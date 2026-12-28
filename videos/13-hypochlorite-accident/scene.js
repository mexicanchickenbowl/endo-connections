// Hypochlorite accident. Hero: one midline cut through the lower jaw. The gold spill at the root tip obeys the plunger.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const B=S.B,at=S.at.bind(S),R=Math.PI/180;
 S.world('house');S.dust({n:7,color:'tan'});
 S.headline('b1',{sub:'The first move in a hypochlorite accident'});
 const C={skin:'#c78a69',skin2:'#a5664a',flesh:'#d9868d',flesh2:'#bf5f66',muscle:'#b84e54',muscle2:'#8f3640',mucosa:'#eaa9ac',tongue:'#d0676d',tongue2:'#a8434c',cort:'#f0dcb4',void:'#3a2019'};

 // ---------- helpers ----------
 // a sheet whose outline passes through several states: m 0,1,2.. (all states have the same number of points)
 const multi=(states,o={},steps=22)=>{const n=S.paper([states[0]],{seed:o.seed||7,...o}),cache={};
  n.bakeAt=m=>{const M=states.length-1,i=Math.round(clamp(m,0,M+.35)*steps);if(cache[i])return cache[i];const u=i/steps,k=Math.min(M-1,Math.floor(u)),f=u-k,q=S.paper([states[k].map((p,j)=>[lerp(p[0],states[k+1][j][0],f),lerp(p[1],states[k+1][j][1],f)])],{...o,seed:o.seed||7});S.nodes.pop();return cache[i]=q.bake()};return n};
 // pool of liquid around a point: soft fingers of random length; rl and rr are the furthest reach left and right, ru and rd up and down
 const bloom=(cx,cy,rl,rr,ru,rd,{seed=1,n=8,base=.64,k=1}={})=>{const r=rng(seed),f=[...Array(n)].map((_,i)=>[(i+.5+(r()-.5)*.6)/n*2*Math.PI,.42+r()*.58,.2+r()*.16]);return[...Array(150)].map((_,i)=>{const a=i/150*2*Math.PI,co=Math.cos(a),si=Math.sin(a);let q=0;for(const[p,h,w]of f){let d=Math.abs(a-p);d=Math.min(d,2*Math.PI-d);q+=Math.pow(h*Math.exp(-(d/w)*(d/w)),3)}q=Math.pow(q,1/3);const g=(base+(1-base)*q)*k;return[cx+(co<0?rl:rr)*g*co,cy+(si<0?ru:rd)*g*si]})};
 // big number with a small line under it, on one pill
 const numTag=(v,sub,o)=>{const a=o.vs||96,b=o.ss||36,L=sub.split('\n'),w=Math.max(measure(v,a,700),...L.map(l=>measure(l,b,600)))+44,h=a*.86+b*1.35*L.length+44;return S.paper(G.rrect(-w/2,-h/2,w,h,30),{lift:24,thick:5,rough:.5,color:'gold',to:'#e2a838',px:0,py:0,...o,paint:c=>{c.fillStyle=PAL.night;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(a,700);c.fillText(v,0,-h/2+22+a*.76);c.font=font(b,600);L.forEach((l,i)=>c.fillText(l,0,h/2-26-(L.length-1-i)*b*1.25))}})};
 const lines=(c,L,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';for(const p of L){c.beginPath();c.moveTo(p[0],p[1]);p.length>4?c.quadraticCurveTo(p[2],p[3],p[4],p[5]):c.lineTo(p[2],p[3]);c.stroke()}};

 // drops of liquid thrown out of a point; a0-a1 is the fan in degrees, g the fall
 const splash=(t,{x,y,n=10,r=260,color='#f2bf47',to='#dd9a26',seed=1,a0=0,a1=360,g=90,s=1,order=6,d=.75,into})=>{const q=rng(seed);for(let i=0;i<n;i++){const a=(a0+(i+.1+q()*.8)/n*(a1-a0))*R,l=r*(.55+q()*.6),w=(7+q()*11)*s,u=t+q()*.07,p=S.paper(`M${w*1.25} 0 C${w*1.25} ${w*.62} ${w*.7} ${w} 0 ${w*.92} C${-w*.8} ${w*.8} ${-w*1.5} ${w*.3} ${-w*2.5} 0 C${-w*1.5} ${-w*.3} ${-w*.8} ${-w*.8} 0 ${-w*.92} C${w*.7} ${-w} ${w*1.25} ${-w*.62} ${w*1.25} 0Z`,{x,y,rot:a/R,color,to,lift:9,thick:2,order,px:0,py:0,rough:.4,paint:c=>{c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(w*.35,-w*.38,w*.42,w*.2,.3,0,7);c.fill()}});if(into)into.add(p);p.show(u).to(u,{x:x+Math.cos(a)*l},d,'out').to(u,{rot:a/R+(Math.cos(a)<0?-1:1)*(18+q()*26)},d*1.1,'io').to(u,{y:y+Math.sin(a)*l},d*.55,'out').to(u+d*.55,{y:'+='+g},d*.65,'in').to(u+d*.62,{s:.1},d*.58,'in');p.t1=u+d*1.2}};

 // ---------- the hero: midline section, patient facing left ----------
 const TX=400,TY=838,TR=-6,tl=(x,y)=>[TX+x*Math.cos(TR*R)-y*Math.sin(TR*R),TY+x*Math.sin(TR*R)+y*Math.cos(TR*R)],AP=tl(2,278);
 const H=S.group({z:0,px:TX,py:TY+40});
 const P=(d,o)=>{const n=S.paper(d,o);H.add(n);return n};
 // behind the cut, in shadow: inner cheek and the far lower teeth
 const back=S.group({z:-90});H.add(back);
 back.add(S.paper('M292 930 C272 800 318 640 410 500 C470 410 540 330 640 260 L1330 260 L1330 1140 L300 1140Z',{color:'#6d3239',to:'#3a1c2c',lift:8,thick:2,rim:.25,paint:c=>{lines(c,[[470,700,560,640,700,640],[430,770,560,690,760,700],[420,850,600,740,900,760]],'rgba(30,8,20,.30)',14)}}));
 back.add(S.paper('M470 900 C560 846 700 822 860 806 C1000 794 1160 790 1330 790 L1330 960 L470 960Z',{color:'#7d3d46',to:'#4c2431',lift:8,thick:3}));
 for(const[x,y,w,h,k]of[[546,846,60,116,0],[618,834,70,98,0],[698,824,74,92,1],[806,814,124,92,2],[944,806,124,86,2],[1078,800,116,80,2]])back.add(S.paper(`M${-w*.36} 0 C${-w*.4} ${-h*.25} ${-w*.54} ${-h*.5} ${-w*.48} ${-h*.8} C${-w*.4} ${-h*1.02} ${k===2?`${-w*.16} ${-h*1.04} 0 ${-h*.82} C${w*.16} ${-h*1.04}`:`${-w*.12} ${-h*(k?.98:1.14)} 0 ${-h*(k?1:1.12)} C${w*.12} ${-h*(k?.98:1.14)}`} ${w*.4} ${-h*1.02} ${w*.48} ${-h*.8} C${w*.54} ${-h*.5} ${w*.4} ${-h*.25} ${w*.36} 0 Q0 ${h*.16} ${-w*.36} 0Z`,{x,y,color:'#9c7f69',to:'#5d434a',lift:7,thick:3,px:0,py:0}));
 // floor of the mouth and tongue
 const floor=P('M486 990 C520 976 566 978 610 990 C760 1010 1000 1010 1220 1010 L1220 1660 L500 1660Z',{color:C.mucosa,to:C.flesh,lift:14,z:0});
 const tongue=P('M1240 806 C1080 800 900 806 776 828 C690 842 606 862 580 902 C566 930 584 952 612 966 C632 978 628 1004 606 1030 C586 1056 566 1090 548 1140 L548 1186 C640 1200 900 1250 1240 1280Z',{color:C.tongue,to:C.tongue2,lift:20,thick:5,paint:c=>{const L=[];for(let i=0;i<15;i++){const a=(-62+i*5.4)*R,q=560+i*36;L.push([560+Math.cos(a)*60,1150+Math.sin(a)*60,560+Math.cos(a)*q*.55-14,1150+Math.sin(a)*q*.55-10,560+Math.cos(a)*q,1150+Math.sin(a)*q])}lines(c,L,'rgba(110,30,42,.30)',7);lines(c,L.map(p=>p.map((v,i)=>i%2?v-6:v)),'rgba(255,214,206,.16)',3)}});
 const strap=P('M546 1188 C700 1196 960 1240 1240 1262 L1240 1440 C960 1412 700 1370 552 1352Z',{color:C.muscle,to:C.muscle2,lift:16,thick:4,paint:c=>{const L=[];for(let i=0;i<6;i++)L.push([556,1206+i*20,800,1218+i*24,1230,1276+i*22]);lines(c,L,'rgba(80,18,30,.34)',6)}});
 // lip and chin
 const skin=P('M314 744 C300 702 238 690 206 716 C168 746 160 806 188 846 C210 876 226 896 222 934 C216 988 168 1014 150 1082 C134 1160 146 1262 186 1350 C216 1420 280 1500 300 1660 L440 1660 L440 1010 L330 1010 C318 1000 304 990 300 968 C294 900 300 820 314 744Z',{color:C.skin,to:C.skin2,lift:22,thick:6,paint:c=>{const g=c.createLinearGradient(0,690,60,880);g.addColorStop(0,'#c4545b');g.addColorStop(.62,'#bb5557');g.addColorStop(1,'rgba(187,85,87,0)');c.fillStyle=g;c.fillRect(120,660,240,260)}});
 const lip=P('M304 766 C292 726 246 716 222 736 C194 760 188 806 210 836 C232 868 250 896 246 938 C240 996 194 1022 178 1088 C164 1160 176 1254 212 1336 C244 1406 300 1480 324 1660 L430 1660 L430 1010 L330 1010 C318 1000 304 990 300 968 C294 900 300 830 304 766Z',{color:C.flesh,to:C.flesh2,lift:3,thick:1,paint:c=>{lines(c,[[262,770,236,850,268,930],[284,780,262,860,284,950],[250,1040,206,1110,230,1230],[284,1030,236,1130,262,1270]],'rgba(130,40,52,.26)',8)}});
 tongue.sway({y:4,rot:.35,period:3.6});lip.sway({y:2,period:3.6,phase:.2});skin.sway({y:2,period:3.6,phase:.2});
 // bone: hard outer plate, spongy core
 const boneD='M334 888 C330 934 328 984 320 1034 C310 1090 284 1130 268 1192 C254 1262 262 1360 300 1480 C330 1560 520 1560 556 1480 C584 1380 578 1262 560 1200 C542 1134 522 1082 508 1022 C500 972 486 926 472 890 C462 876 450 880 444 892 L356 894 C350 880 340 878 334 888Z';
 const bone=P(boneD,{color:C.cort,to:'bone',lift:18,thick:5});
 const rs=rng(11),spots=[];for(let i=0;i<300;i++)spots.push([262+rs()*310,900+rs()*520,5+rs()*11,rs()]);
 const core=P('M352 910 C348 950 346 992 340 1040 C330 1100 306 1140 290 1200 C278 1266 286 1350 320 1460 C350 1530 500 1530 534 1460 C560 1366 556 1266 540 1208 C522 1140 502 1090 488 1030 C480 984 470 946 458 912Z',{color:'bone',to:'marrow',lift:0,thick:0,rim:-1,paint:c=>{for(const[X,Y,q,k]of spots){c.fillStyle=k>.5?'rgba(168,120,66,.8)':'rgba(190,146,88,.75)';c.beginPath();c.ellipse(X,Y,q*(.8+k*.7),q*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(116,76,38,.35)';c.beginPath();c.ellipse(X-q*.12,Y-q*.2,q*(.6+k*.5),q*.45,k*3,0,7);c.fill()}}});
 // redness in the tissue
 const flush=S.glow({x:AP[0]+30,y:AP[1]+20,r:470,color:'#e02c34',blend:'source-over',a:0});H.add(flush);
 const chill=S.glow({x:190,y:1120,r:300,color:'#8fc0f6',blend:'source-over',a:0});H.add(chill);
 // gum
 const gumL=P('M342 842 C326 848 318 890 312 940 C310 968 312 992 322 1006 C334 996 334 960 338 920 C342 890 348 866 352 846Z',{color:'gum',to:C.flesh2,lift:8,thick:3});
 const gumR=P('M456 830 C476 838 490 880 504 930 C512 962 524 984 548 992 C536 1010 510 1006 500 984 C488 950 474 910 460 886 C452 868 450 848 456 830Z',{color:'gum',to:C.flesh2,lift:8,thick:3});

 // flecks that a syringe cannot call back. They lie under the pool, so they show once it is drawn off
 const flecks=[[640,1090,17],[716,1178,13],[250,1130,15],[556,1176,14],[800,1112,12],[322,1172,11],[520,1010,10]].map(([x,y,r],i)=>{const n=S.paper(G.blob(0,0,r*1.18,r*.96,{seed:i+3,amp:.09}),{x,y,color:'#f8cf5e',to:'#d9952a',lift:5,thick:2,rough:.4,px:0,py:0,paint:c=>{c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-r*.35,-r*.38,r*.36,r*.2,-.4,0,7);c.fill()}});H.add(n);n.t0=1e9;return n.sway({x:3,y:3,period:3+i*.3,phase:i*.2})});
 // the spill: 0 nothing, 1 residue, 2 bloom, 3 wide. Four contour sheets of one pool, red burnt tissue at the rim
 const X0=AP[0],Y0=AP[1],SP=[['#a92a33','#7d1c2a',1.12],['#e08a2c','#b9661f',1],['#f2bf47','#dd9a26',.8],['#ffe9a6','#f8d05e',.52]].map(([a,b,k],i)=>multi([
   bloom(X0,Y0+5,9,9,9,9,{seed:12,k,base:.98}),bloom(X0,Y0+12,54,62,38,44,{seed:15,k,n:6,base:.76}),bloom(X0,Y0+22,186,196,150,178,{seed:12,k,n:9,base:.62}),bloom(X0,Y0+16,250,480,176,196,{seed:27,k,n:11,base:.56})],
   {color:a,to:b,lift:i?5:9,thick:i?2:3,seed:40+i,rough:1.8,rim:.8}));
 const spill=S.group();SP.forEach(n=>{n.set(-9,{m:0});spill.add(n)});H.add(spill);
 const at3=(A,m)=>{m=clamp(m,0,3);const i=Math.min(2,Math.floor(m));return lerp(A[i],A[i+1],m-i)},br=rng(31),bubs=[...Array(30)].map(()=>[br()*6.283,.35+br()*.55,.5+br()*.7,br(),3+br()*8]);
 spill.add(S.dyn((c,t)=>{const m=SP[1].get('m',t),al=clamp((m-1.1)/.4)*SP[1].get('a',t);if(al<=0)return;const L=at3([9,54,186,250],m),Q=at3([9,62,196,400],m),V=at3([9,40,160,180],m);for(const[a,q,sp,ph,r]of bubs){const u=(t*sp*.5+ph)%1,k=.2+u*q*.72,x=X0+Math.cos(a)*k*(Math.cos(a)<0?L:Q)*.8,y=Y0+18+Math.sin(a)*k*V*.8-u*16,z=r*(.5+u*.7);c.globalAlpha=al*Math.sin(Math.PI*u);c.fillStyle='rgba(255,251,232,.62)';c.strokeStyle='rgba(168,98,20,.6)';c.lineWidth=2;c.beginPath();c.arc(x,y,z,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(x-z*.3,y-z*.35,z*.26,0,7);c.fill()}}));
 spill.sway({rot:.7,period:3.4});spill.px=X0;spill.py=Y0;
 const spillTo=(t,m,d=.6,e='back',gap=.05)=>{const inn=m>=SP[1].get('m',t);SP.forEach((n,i)=>n.to(t+(inn?SP.length-1-i:i)*gap,{m},d,e))};
 // saline forced out of the root tip
 const jet=multi([bloom(X0,Y0+4,5,5,5,5,{seed:51}),bloom(X0+6,Y0+30,70,78,44,64,{seed:51,n:6}),bloom(X0+16,Y0+24,150,250,70,104,{seed:51,n:8,base:.55})],{color:'#b5d5fb','to':'#5f97e0',lift:6,thick:2,seed:77,rough:1.8});jet.set(-9,{m:0,a:0});H.add(jet);
 const under=S.group();H.add(under);

 // tooth, cut open. origin at the neck, lip side to the left
 const T=S.group({x:TX,y:TY,rot:TR});
 const crownD='M-62 4 C-74 -44 -66 -120 -33 -186 C-28 -196 -6 -199 -2 -190 C10 -150 22 -104 40 -64 C52 -38 66 -26 62 4 C64 74 52 170 25 250 C17 274 8 284 2 284 C-6 284 -12 276 -18 262 C-40 206 -62 110 -62 4Z';
 const voidD='M-15 -122 C-6 -118 6 -116 20 -112 L45 -54 C34 -46 24 -34 19 -14 C18 50 15 150 9 226 L7 282 L-3 282 L-6 226 C-14 150 -20 50 -21 -14 C-26 -60 -23 -96 -15 -122Z';
 const sock=S.paper(G.offset(G.svg('M-60 34 C-60 110 -40 206 -18 262 C-12 276 -6 284 2 284 C8 284 17 274 25 250 C50 170 62 100 60 34Z'),9),{color:'pdl',lift:0,thick:0,rim:0,shadow:0});
 const outer=S.paper(crownD,{color:'#fffaf0',to:mix('enamel','dentin',.2),lift:16,thick:5,paint:c=>{c.fillStyle=mix('dentin','marrow',.5);c.beginPath();c.moveTo(-90,6);c.quadraticCurveTo(0,-26,90,2);c.lineTo(90,300);c.lineTo(-90,300);c.fill()}});
 const dent=S.paper('M-57 2 C-54 -46 -40 -98 -22 -138 C-18 -150 -9 -150 -6 -140 C2 -112 10 -88 20 -62 C30 -36 54 -20 57 6 C58 74 47 168 21 246 C14 268 7 277 2 277 C-4 277 -9 268 -14 256 C-36 202 -57 108 -56 -4Z',{color:'dentin',to:mix('dentin','marrow',.35),lift:2,thick:0,rim:-1});
 const hole=S.paper(voidD,{color:C.void,lift:0,thick:0,rim:-1,rough:.5});
 const liq=(a,b)=>{const n=S.paper(G.offset(G.svg('M-19 -76 C-8 -80 14 -78 30 -74 L38 -58 C30 -46 22 -32 18 -14 C17 50 14 150 8 226 L7 284 L-3 284 L-5 226 C-13 150 -19 50 -20 -14 C-23 -40 -22 -60 -19 -76Z'),-2),{color:a,to:b,lift:0,thick:0,rim:0,rough:.4,dir:'down',shadow:0});n.set(-9,{wipe:0});return n};
 const cGold=liq('#f8cf5e','#eeb032'),cBlue=liq('#b5d5fb','#6fa5ea'),cRed=liq('#c23a3f','#9d2530');cRed.o.dir='up';
 T.add(sock,outer,dent,hole,cGold,cBlue,cRed);
 // specks that show which way the liquid is moving
 const flows=[];const flow=(t0,t1,dir,col='rgba(255,255,255,.85)',end=276)=>flows.push({t0,t1,dir,col,end});
 T.add(S.dyn((c,t)=>{for(const f of flows){if(t<f.t0||t>f.t1)continue;const k=Math.min(clamp((t-f.t0)/.2),clamp((f.t1-t)/.2)),L=f.end+50;for(let i=0;i<9;i++){const u=(((t-f.t0)*190*f.dir+i*L/9)%L+L)%L,y=-50+u,e=Math.min(1,u/40,(L-u)/30);c.globalAlpha=k*e;c.strokeStyle=f.col;c.lineCap='round';c.lineWidth=lerp(8,4,u/L);const x=-1+(i%2?1:-1)*lerp(8,1,u/L);c.beginPath();c.moveTo(x,y-7);c.lineTo(x,y+7);c.stroke()}}}));
 H.add(T);

 // ---------- syringe: the plunger is the decision ----------
 const HX=536,HY=748,IN=62,OUT=214;
 const syringe=(col,col2,label,start)=>{const g=S.group({z:0,order:20}),b=S.group({x:HX,y:HY,rot:-7}),p={};
  const ndl=[[HX+8,HY-1],[492,753],[446,754],[tl(16,-70)[0]+6,tl(16,-70)[1]],tl(2,-34),tl(0,20),tl(0,118)];
  g.add(S.paper(G.strip(ndl,[11,9]),{color:'#dfe8f2',to:'#8fa3ba',lift:7,thick:2,rough:.2}));
  p.rod=S.group({x:start});
  p.rod.add(S.paper(G.rect(20,-12,262,24),{color:'#f3efe4',to:'#c3c4c4',lift:8,thick:2}),S.paper(G.rrect(272,-60,24,120,10),{color:'#eef4fb',to:'sky',lift:16,thick:5}),S.paper(G.rrect(0,-43,30,86,8),{color:'#27324a',to:'#141c30',lift:4,thick:2}));
  p.back=S.paper(G.rrect(36,-52,272,104,14),{color:'#8fa6c4',to:'#5f7a9f',lift:18,thick:4,a:.62});
  p.fluid=S.paper(G.rect(46,-43,250,86),{color:col,to:col2,lift:0,thick:0,rim:0,rough:.3,dir:'right',shadow:0});
  p.front=S.paper(G.add(G.rrect(36,-54,272,108,16),G.rrect(48,-40,248,80,8)),{color:'#f4f8fd',to:'#c4d5ea',lift:4,thick:3,paint:c=>{c.fillStyle='rgba(20,33,63,.55)';for(let i=0;i<11;i++)c.fillRect(70+i*21,40,3,i%5?7:13)}});
  p.glare=S.dyn(c=>{c.fillStyle='rgba(255,255,255,.34)';c.beginPath();c.roundRect(58,-34,228,13,6);c.fill()});
  p.flange=S.paper(G.rrect(298,-86,24,172,10),{color:'#f4f8fd',to:'#b9cce4',lift:12,thick:5});
  p.hub=S.paper('M-4 -10 L12 -11 L24 -28 L40 -32 L40 32 L24 28 L12 11 L-4 10Z',{color:'blue2',to:'blue',lift:10,thick:4});
  b.add(p.back,p.fluid,p.rod,p.front,p.glare,p.hub,p.flange);
  if(label)b.add(S.paper(G.rrect(74,-29,measure(label,42,700)+30,58,10),{color:'#fffdf6',lift:3,thick:1,paint:c=>{c.fillStyle=PAL.night;c.font=font(42,700);c.textBaseline='alphabetic';c.fillText(label,89,15)}}));
  g.add(b);g.parts=p;const w=x=>clamp((x-46+6)/250,0,1);p.fluid.set(-9,{wipe:w(start)});
  g.push=(t,x,d=.5,e='io')=>{p.rod.to(t,{x},d,e);p.fluid.to(t,{wipe:w(x)},d,e);return g};
  g.enterS=(t,d=.62)=>{g.show(t).set(t-.01,{x:820,y:-150}).to(t,{x:0},d*.62,'out').to(t+d*.5,{y:0},d*.5,'soft');S.sfx(t,'slide',.5);return g};
  g.leave=(t,d=.6,end=true)=>{g.to(t,{y:-150},d*.42,'io').to(t+d*.32,{x:840},d*.68,'in');if(end)g.t1=t+d+.01;return g};return g};
 const arrow=(x,y,dir,col,col2,s=1)=>S.paper(D.arrow,{x,y,s,sx:dir,color:col,to:col2,lift:18,thick:6,z:0,order:26,px:0,py:0});

 // ================= b1: it just went through =================
 const na=syringe('#f8cf5e','#eeb032','NaOCl',196);
 const tp=at('b1','passed');
 na.push(-.4,112,tp+.75,'sine').push(tp,IN+14,.28,'in');
 cGold.set(-1,{wipe:.42}).to(-.35,{wipe:.94},tp+.25,'sine').to(tp-.1,{wipe:1},.12,'in');flow(-.5,at('b1','Rinse')+.1,1);
 SP.forEach(n=>n.set(-8,{m:1.3}));spillTo(-.4,1.56,.5,'back',.03);spillTo(.32,1.66,.4,'back',.03);spillTo(.78,1.76,.45,'back',.03);spillTo(tp,2.18,.6,'back',.06);S.sfx(.3,'slide',.4);S.sfx(tp,'thud',.7);S.sfx(tp+.1,'tear',.5);
 splash(-.16,{x:X0,y:Y0+10,n:8,r:260,a0:-10,a1:190,g:80,seed:4,s:.8,d:1,into:under});splash(tp+.02,{x:X0,y:Y0+10,n:16,r:360,a0:-25,a1:205,g:110,seed:9,s:1.25,d:.95,into:under});
 S.cam.to(tp,{s:1.13,x:-40,y:-26},.2,'out').to(tp+.2,{rot:.7},.06,'out').to(tp+.27,{rot:0},.4,'spring').to(tp+.55,{s:1,x:0,y:0},.95,'io');
 const shove=(t,k,d=.5,e='back')=>{tongue.to(t,{x:26*k,y:-8*k},d,e);floor.to(t,{x:16*k,y:6*k},d,e);strap.to(t,{x:14*k,y:14*k},d,e);skin.to(t,{x:-16*k},d,e);lip.to(t,{x:-13*k},d,e)};
 shove(-.4,.3,.3,'out');shove(tp,1,.55);flush.set(-9,{a:.22}).to(tp,{a:.5},.4);
 const tr=at('b1','Rinse')-.08,td=at('b1','draw')-.08;
 const aL=arrow(652,934,-1,'#a9cdfa','#4f86d6',.8),aR=arrow(918,934,1,'#ffd76a','#e2a02c',.8);
 aL.from(tr,{x:'+=150',s:.3,a:0},.4,'back');aR.from(td,{x:'-=150',s:.3,a:0},.4,'back');
 S.sfx(tr,'tick',.6);S.sfx(td,'tick',.6);
 na.push(tr,IN,.3,'out');spillTo(tr,2.3,.3,'out',.02);splash(tr+.05,{x:X0,y:Y0+10,n:5,r:270,a0:0,a1:180,g:60,seed:14,into:under});na.push(td,104,.36,'out');spillTo(td,1.78,.36,'out',.02);
 na.push(B.b1.t1,84,.4,'sine');spillTo(B.b1.t1,2,.4,'sine',.02);
 aL.sway({x:7,period:1.3});aR.sway({x:-7,period:1.3});
 S.coverAt=Math.max(td+.42,B.b1.t1-.1);S.coverCam={s:1.05,x:-20,y:84};

 // ================= b2: pain, stop, count =================
 const th=at('b2','hurts')-.08,ts=at('b2','stop')-.06,tn=at('b2','99%')-.1,to=at('b2','Of')-.1;
 for(const a of[aL,aR])a.exit(B.b2.t0+.1,{s:.2,a:0},.28);
 na.push(B.b2.t0+.35,IN+6,th-B.b2.t0-.2,'sine');spillTo(B.b2.t0+.5,2.2,th-B.b2.t0-.3,'sine',.02);flow(B.b2.t0+.35,th+.35,1);
 const bolts=[[196,1010,-20,.98],[668,972,24,1.05],[796,1150,58,.8]].map(([x,y,r,s],i)=>{const n=S.paper(D.bolt,{x,y,rot:r,s,color:'#fff3cf',to:'#ffcf4d',lift:18,thick:5,order:24,px:0,py:0});n.from(th+i*.06,{x:AP[0],y:AP[1]+20,s:.1},.42,'back');n.sway({rot:4,x:4,period:.5,phase:i*.3});return n});
 S.sfx(th,'snip',.7);
 flush.to(th,{a:.95},.25,'out').to(th+.35,{a:.6},.25,'sine').to(th+.62,{a:.95},.25,'sine').to(th+.95,{a:.7},.3,'sine');
 const sign=()=>{const n=S.paper(G.star(0,0,104*Math.cos(22.5*R),104,4,0).map(()=>[...Array(8)].map((_,i)=>[108*Math.cos((i*45+22.5)*R),108*Math.sin((i*45+22.5)*R)])),{x:884,y:704,color:'#e14b50',to:'#b92c38',lift:28,thick:7,order:28,px:0,py:0,paint:c=>{c.strokeStyle='#fff6e6';c.lineWidth=7;c.beginPath();for(let i=0;i<8;i++){const a=(i*45+22.5)*R;c[i?'lineTo':'moveTo'](94*Math.cos(a),94*Math.sin(a))}c.closePath();c.stroke();c.fillStyle='#fff6e6';c.beginPath();c.roundRect(-62,-17,124,34,6);c.fill()}});return n};
 const stop1=sign().from(ts,{s:2.6,a:0,rot:-24},.24,'in');S.sfx(ts+.2,'thud',.9);na.to(ts+.22,{x:-8,y:3},.06,'out').to(ts+.28,{x:0,y:0},.3,'spring');
 S.cam.to(ts+.2,{y:9},.05,'out').to(ts+.25,{y:0},.35,'spring');
 // count of the 76 reported accidents, one figure each: 75 of 76 is the 99%
 const pan=S.group({z:0,order:40,hud:true}),card=S.paper(G.rrect(40,612,1000,700,40),{color:'#1b2233',to:'#1a2a47',lift:34,thick:5,rough:.5});pan.add(card);
 pan.from(to,{y:'+=860'},.62,'soft');S.sfx(to,'whoosh',.6);
 const gx=48,gy=75,x0=540-9*gx,y0=956,t76=at('b2','76')-.06,trv=at('b2','review')+.06,k0=trv+.3,k1=tn+.24,uk=k=>lerp(k0,k1,k/75);
 // first the 76 people arrive, one figure per accident, with the count
 for(let j=0;j<4;j++)for(let i=0;i<19;i++){const o={x:x0+i*gx,y:y0+j*gy,s:.205,px:0,py:0,lift:5,thick:3,res:.7},k=j*19+i,a=S.paper(D.person,{...o,color:'#8593ad'});pan.add(a);const ua=t76+.22+k/75*1.1;a.from(ua,{s:.02,y:'-=46'},.32,'back');if(k<75){const b=S.paper(D.person,{...o,color:'yellow',to:'gold2'}),u=uk(k);pan.add(b);b.t0=u;b.set(u-.001,{s:.09}).to(u,{s:.236},.1,'out').to(u+.1,{s:.205},.22,'back');a.t1=u+.1}}
 const c76=S.counter({x:236,y:778,size:250,color:'enamel',from:0});pan.add(c76);c76.show(t76).to(t76+.18,{v:76},1.14,'lin').to(t76+1.34,{s:1.07},.1,'out').to(t76+1.44,{s:1},.3,'spring').exit(trv,{sx:.04},.16,'in');S.sfx(t76+1.3,'tap',.6);
 const l76=S.text('reported\naccidents',{x:420,y:782,size:62,color:'enamel',align:'left',weight:700,lh:1.12});pan.add(l76);l76.from(t76+.1,{x:'+=50',a:0},.4,'soft').exit(trv,{a:0,x:'+=50'},.18);
 const cnt=S.counter({x:352,y:778,size:250,suffix:'%',color:'yellow',from:0});pan.add(cnt);cnt.from(trv+.16,{sx:.04},.2,'soft').to(k0,{v:75/76*100},k1-k0,'lin').to(k1,{s:1.08},.1,'out').to(k1+.1,{s:1},.35,'spring');S.sfx(k1,'pop',.7);
 const lab=S.text('had pain\nwithin 24 h',{x:648,y:782,size:62,color:'enamel',align:'left',weight:700,lh:1.12});pan.add(lab);lab.from(tn+.05,{x:'+=50',a:0},.4,'soft');
 const lab2=S.text('76 reported accidents',{x:98,y:1262,size:38,color:'#c4d0e2',align:'left',weight:600});pan.add(lab2);lab2.from(trv+.2,{a:0},.3);
 // the pain bolt strikes the crowd and switches the figures on, row by row
 const zap=S.paper(D.bolt,{x:1190,y:560,rot:14,s:.56,color:'#fff3cf',to:'#ffcf4d',lift:26,thick:5,order:44,px:0,py:0,hud:true});zap.show(trv-.1).to(trv-.1,{x:x0+26,y:y0-70},k0-trv+.1,'io').sway({rot:5,x:2,period:.5});S.sfx(k0,'snip',.7);
 for(let j=0;j<4;j++){const a=uk(j*19),b=uk(Math.min(74,j*19+18));zap.to(a,{x:x0+Math.min(18,(j===3?17:18))*gx+26},b-a,'lin');if(j<3)zap.to(b,{x:x0+26,y:y0+(j+1)*gy-70},uk((j+1)*19)-b,'lin')}
 zap.exit(k1+.08,{x:'+=260',y:'-=160',a:0},.35);

 // ================= b3: two papers say rinse =================
 const t3=B.b3.t0;
 S.cam.to(k1+.5,{s:1.24,x:-62,y:24},1.2,'io').to(t3-.26,{y:-20},.4,'io').to(at('b3','2014')-.3,{s:1,x:0,y:0},1,'io');
 pan.exit(t3-.26,{y:'+=880'},.45,'in');S.sfx(t3-.26,'whoosh',.5);
 bolts.forEach((b,i)=>b.exit(to+.65+i*.01,{a:0},.05));stop1.exit(to+.7,{a:0},.05);na.t1=to+.8;
 const sa=syringe('#b5d5fb','#6fa5ea','Saline',OUT-8);sa.show(to+.8);
 spillTo(to+.8,2,.05,'lin',0);flush.to(to+.8,{a:.5},.05);
 const r3=t3+.02;cGold.to(r3+.1,{wipe:.3},.01).to(r3+.1,{wipe:0},.2);
 cGold.set(to+.85,{wipe:1});cBlue.to(r3,{wipe:1},.85,'sine');sa.push(r3,150,1.5,'sine');flow(r3,r3+1.9,1);S.sfx(r3,'drop',.6);
 // the rinse washes back out of the crown; the pool below does not move
 const wash=(t,k=1)=>splash(t,{x:tl(26,-104)[0],y:tl(26,-104)[1],n:5,r:150*k,a0:-95,a1:10,g:300,seed:Math.round(t*7),s:.72,color:'#b5d5fb',to:'#5f97e0',order:22,d:.8});wash(r3+.45);wash(r3+.95,.8);const leap=(t,x,y)=>{const [cx,cy]=tl(22,-108),p=S.paper(D.drop,{x,y,s:.36,color:'#7fb0ee',to:'#3f73c4',lift:24,thick:4,order:31,px:0,py:0});p.show(t).to(t,{s:.5},.16,'back').to(t+.1,{x:cx},.6,'sine').to(t+.1,{y:cy-96},.36,'out').to(t+.46,{y:cy},.24,'in').to(t+.5,{s:.2},.2,'in');p.t1=t+.71;S.sfx(t+.05,'pop',.4);S.sfx(t+.68,'drop',.5);wash(t+.68,.95)};leap(at('b3','guidance')+.02,634,1160);leap(at('b3','systematic')+.02,846,1180);
 // study sheets carry the same drop: rinse
 const sheet=(year,x,y,rot,kind)=>{const w=246,h=336,g=S.group({x,y,rot,order:30}),n=S.paper(G.rrect(-w/2,-h/2,w,h,8),{color:'#fbf6e8',to:'#ece3cd',lift:26,thick:5,px:0,py:0,paint:c=>{c.fillStyle=kind?'#e9a63a':'#4f86d6';c.fillRect(-w/2,-h/2,w,104);c.fillStyle=kind?PAL.night:'#fffdf6';c.font=font(84,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText(year,0,-h/2+82);c.fillStyle='rgba(42,60,100,.24)';for(let i=0;i<3;i++)c.fillRect(-w/2+26,-h/2+126+i*24,[210,186,150][i],10);
   const put=(d,X,Y,s,f)=>{c.save();c.translate(X,Y);c.scale(s,s);c.beginPath();for(const p of G.svg(d))p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fillStyle=f;c.fill();c.restore()};
   if(!kind)put(D.drop,-60,100,.36,'#4f86d6');else{put(D.drop,-58,100,.3,'#4f86d6');put(D.arrow,2,106,.18,PAL.night);for(const[k,f]of[[1,'#e08a2c'],[.6,'#f8d05e']]){c.fillStyle=f;c.beginPath();bloom(70,104,40,38,38,38,{seed:12,k,n:7,base:.5}).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fill()}}}});g.add(n);if(!kind){g.ck=S.paper(D.check,{x:44,y:106,s:.4,color:'#37a862',to:'#23804a',lift:8,thick:3,px:0,py:0});g.add(g.ck)}return g};
 const s14=sheet('2014',682,1052,-6),s25=sheet('2025',914,1084,5);
 s14.from(at('b3','2014')-.1,{x:'+=460',y:'-=60',rot:30},.6,'soft').sway({rot:.8,period:4});s25.from(at('b3','2025')-.1,{x:'+=360',y:'-=40',rot:34},.6,'soft').sway({rot:.8,period:4.4,phase:.4});
 s14.ck.from(at('b3','British')-.05,{s:1.5,a:0,rot:-30},.22,'in');s25.ck.from(at('b3','agrees')-.05,{s:1.5,a:0,rot:-30},.22,'in');S.sfx(at('b3','British')+.14,'tap',.6);S.sfx(at('b3','agrees')+.14,'tap',.6);
 S.sfx(at('b3','2014')-.1,'slide',.7);S.sfx(at('b3','2025')-.1,'slide',.7);
 sa.push(at('b3','A')-.1,118,2.2,'sine');flow(at('b3','A')-.1,at('b3','A')+2,1);

 // ================= b4: the catch =================
 const s26=sheet('2026',806,1040,-2,1);s26.set(-9,{s:1.26}).from(at('b4','2026')-.1,{x:'+=460',y:'-=50',rot:26},.6,'soft').sway({rot:.8,period:4.2,phase:.2});s14.to(at('b4','2026')-.02,{x:758,y:1056,rot:-15},.55,'soft');s25.to(at('b4','2026')-.02,{x:860,y:1062,rot:14},.55,'soft');S.sfx(at('b4','2026')-.1,'slide',.7);
 s26.to(at('b4','catch')-.08,{s:1.38,rot:3},.3,'back').to(at('b4','catch')+.4,{s:1.26,rot:-2},.35);S.sfx(at('b4','catch')-.05,'pop',.5);
 const tsal=at('b4','saline')-.1,tpu=at('b4','push')-.1,tpg=at('b4','pushing')-.1,tdp=at('b4','deeper')-.1;
 [s14,s25,s26].forEach((n,i)=>n.exit(tsal+i*.07,{y:'+=620',rot:i%2?24:-22},.5,'in'));
 S.cam.to(tsal+.05,{s:1.36,x:-84,y:190},.85,'io').to(tpu-.62,{s:1,x:0,y:0},.62,'io');flecks.forEach(n=>n.show(tdp+.2));
 flow(tsal,tpu-.3,1,'rgba(255,255,255,.95)',262);
 const aP=arrow(884,900,-1,'#a9cdfa','#4f86d6',1).from(tpu,{x:'+=190',a:0},.3,'out');aP.to(tpu+.3,{x:'-=26'},.25,'sine').to(tpu+.55,{x:'+=26'},.25,'sine').to(tpg,{x:'-=70',s:1.12},.9,'io').exit(B.b4.t1+.02,{a:0,x:'-=60'},.25);
 sa.push(tpu,88,.3,'out').push(tpg,IN,tdp-tpg+.3,'io');S.sfx(tpu,'thud',.6);
 jet.set(tpu-.02,{a:1}).to(tpu,{m:1},.4,'back').to(tpg+.1,{m:2},tdp-tpg+.35,'io');flow(tpu,tdp+.6,1,'rgba(255,255,255,1)');
 spillTo(tpu,2.25,.35,'back',.03);spillTo(tpg,2.6,tdp-tpg-.05,'io',.05);spillTo(tdp,3,.42,'back',.05);S.sfx(tdp,'tear',1);splash(tdp+.04,{x:X0+150,y:Y0+10,n:9,r:470,a0:-40,a1:14,g:30,seed:23,s:1.1,d:.9,into:under});splash(tdp+.04,{x:X0-60,y:Y0+10,n:5,r:270,a0:162,a1:222,g:40,seed:29,s:.9,d:.9,into:under});
 shove(tpg,1.3,tdp-tpg,'io');shove(tdp,2.2,.45,'back');flush.to(tdp,{a:.95},.4);S.cam.to(tdp+.06,{y:-8,rot:.5},.06,'out').to(tdp+.12,{y:0,rot:0},.45,'spring');

 // ================= b5: draw back first =================
 const t5=B.b5.t0,tdr=at('b5','draw')-.06,tth=at('b5','Then')-.05,tge=at('b5','gently')-.05;
 sa.leave(t5-.44,.4,false);sa.hide(t5+.16);
 const em=syringe('#f8cf5e','#eeb032','',IN-8);em.parts.fluid.set(-9,{wipe:0});em.enterS(t5-.08,.42);
 const tq=tth-.2,dd=tq-tdr-.52;
 em.parts.rod.to(tdr+.1,{x:OUT},dd,'io');em.parts.fluid.to(tdr+.75,{wipe:.4},dd-.65,'io');
 const aD=arrow(790,904,1,'#ffd76a','#e2a02c',1).from(tdr,{x:'-=190',a:0},.35,'out');aD.to(tdr+.4,{x:'+=80'},dd*.8,'io').exit(tq-.42,{a:0,x:'+=60'},.25);S.cam.to(tdr+.2,{s:1.1,x:46,y:-6},dd,'sine').to(tq-.25,{s:1,x:0,y:0},.7,'io');
 S.sfx(tdr+.1,'slide',.7);
 cBlue.to(tdr+.05,{wipe:0},.3,'io');jet.to(tdr+.05,{m:0},.5,'io').to(tdr+.5,{a:0},.05);cGold.set(tdr+.3,{wipe:0}).to(tdr+.3,{wipe:1},.12);flow(tdr+.25,tq-.42,-1);
 spillTo(tdr+.2,1.36,dd,'io',.09);shove(tdr+.2,.25,dd,'io');flush.to(tdr+.2,{a:.5},dd);
 
 cGold.to(tq-.44,{wipe:0},.25);
 em.leave(tq-.34,.42);
 const sb=syringe('#b5d5fb','#6fa5ea','Saline',OUT-20);sb.enterS(tq+.06,.46);
 const trg=Math.max(tq+.52,tge-.1);cBlue.set(tq+.45,{wipe:0}).to(trg,{wipe:.8},.85,'sine');sb.push(trg,162,1.05,'sine');flow(trg+.3,B.b6.t0+.1,1,'rgba(255,255,255,.75)',190);S.sfx(tge-.1,'drop',.5);

 // ================= b6: let it drain =================
 const t6=B.b6.t0,tb=at('b6','bleeding')-.08,tc=at('b6','cold')-.08,tl6=at('b6','relief')-.12,tho=at('b6','hourly')-.1;
 sb.leave(t6-.02,.42);cBlue.to(t6,{wipe:0},.3);
 cRed.set(tb-.01,{wipe:0}).to(tb,{wipe:1},.45,'out');flow(tb,tc+.9,-1,'rgba(255,214,120,.95)');
 const rp=[tl(4,-52),tl(12,-80),tl(30,-92),tl(47,-72),tl(62,-34),tl(70,4),tl(78,60),tl(96,110),tl(122,146),[560,972]],rib=S.paper(G.strip(rp,u=>lerp(24,15,u)+5*Math.sin(u*11)),{color:'#c23a3f',to:'#8d1f2b',lift:12,thick:4,along:rp,alongW:70,rough:1,cap:'round'});H.add(rib);rib.set(-9,{reveal:0}).to(tb+.3,{reveal:1},.75,'io');S.sfx(tb+.2,'drop',.6);
 const pool=S.paper(G.blob(574,980,54,17,{seed:4,amp:.2}),{color:'#b02f38',to:'#8d1f2b',lift:3,thick:2});H.add(pool);pool.from(tb+.95,{s:.1},.9,'out');
 spillTo(tb+.3,.95,1.6,'io',.05);flecks.forEach((n,i)=>n.to(tb+.5+i*.18,{s:.55,a:.9},.7));
 S.cam.to(t6+.02,{s:1.24,x:-66,y:-46},.8,'io').to(tc-.36,{s:1,x:-64,y:0},.62,'io');
 splash(tb+.95,{x:556,y:962,n:6,r:120,a0:-150,a1:-20,g:150,seed:41,s:.62,color:'#d0454b',to:'#8d1f2b',d:.6});
 // cold pack on the chin
 const ice=S.group({x:98,y:1130,rot:8,order:32});ice.add(S.paper(G.smooth([[-150,-150],[-40,-166],[90,-150],[118,-60],[126,30],[104,140],[0,164],[-150,150],[-170,0]]),{color:'#bfe0ff',to:'#5c9be6',lift:26,thick:8,paint:c=>{c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=11;c.lineCap='round';for(let i=0;i<6;i++){c.save();c.translate(14,0);c.rotate(i*60*R);c.beginPath();c.moveTo(0,0);c.lineTo(0,-84);c.moveTo(0,-50);c.lineTo(-22,-72);c.moveTo(0,-50);c.lineTo(22,-72);c.stroke();c.restore()}}}));
 ice.from(tc,{x:'-=330',rot:-14},.5,'soft').sway({rot:1.2,period:3});S.sfx(tc,'thud',.5);skin.to(tc+.28,{x:'+=8'},.2,'out');
 chill.to(tc+.2,{a:.6},.7);flush.to(tc+.2,{a:.12},1.1);shove(tc+.35,0,.9,'sine');
 const cap=K.pill(S,{x:0,y:0,s:1,rot:0,a:'#e6565b',b:'cream'});const capG=S.group({x:676,y:706,rot:-24,order:33});capG.add(cap);capG.from(tl6,{x:'+=380',y:'-=70',rot:200},.7,'soft').sway({rot:3,period:3.2});S.sfx(tl6+.3,'tick',.6);
 // 24 hourly checks round the dial
 const dial=S.group({x:742,y:1034,order:34});dial.add(S.paper(G.ellipse(0,0,236),{color:'#f3e9d2',to:'#d9c79c',lift:30,thick:8}),S.paper(G.ellipse(0,0,218),{color:'#1d2740',to:'#1a2d50',lift:0,thick:0,rim:-1}));
 for(let i=0;i<24;i++){const a0=-90+i*15+1.7,a1=a0+11.6,s0=S.paper(G.arc(0,0,150,205,a0,a1),{color:'#42516f',lift:2,thick:2,res:.8}),s1=S.paper(G.arc(0,0,148,208,a0,a1),{color:'yellow',to:'gold2',lift:5,thick:3,res:.8});const u=tho+.3+i/24*(B.b6.t1-.15-tho-.3);dial.add(s0,s1);s1.t0=u;s1.set(u-.001,{s:.86}).to(u,{s:1},.2,'back');if(i%4===0)S.sfx(u,'tick',.35)}
 dial.add(S.text('24 h',{y:-16,size:100,color:'enamel'}),S.text('hourly',{y:58,size:44,color:'yellow',weight:600}));
 dial.from(tho,{y:'+=520',rot:40},.6,'soft').sway({rot:1,period:4});S.sfx(tho,'slide',.6);

 // ================= b7: recover, then the one that did not go that way =================
 const t7=B.b7.t0,trc=at('b7','recover')-.1,tbu=at('b7','But')-.28,tsw=at('b7','swelling')-.08,tbl=at('b7','airway')-.1,twi=at('b7','within')-.05,tho7=at('b7','within')+.02;
 S.cam.to(t7-.1,{x:0},.7,'io');
 ice.exit(t7-.2,{x:'-=340'},.45);capG.exit(t7-.2,{x:'+=460',rot:'+=160'},.45);dial.exit(t7-.12,{y:'+=560'},.45);rib.to(t7,{a:0},.4);pool.to(t7,{a:0},.4);cRed.to(t7,{wipe:0},.5);
 spillTo(t7+.2,.5,trc-t7+.3,'io',.03);SP[0].to(t7+.3,{a:0},.8);SP[1].to(t7+.3,{a:0},.8);flecks.forEach((n,i)=>n.to(t7+.15+i*.1,{s:.1,a:0},.5));flush.to(t7,{a:0},1);chill.to(t7,{a:0},.8);
 const sunG=S.glow({x:AP[0],y:AP[1]-60,r:420,color:'#ffd98a',a:0,order:5});sunG.to(trc-.25,{a:.55},.4,'out').to(trc+.35,{a:0},.6);
 const okb=S.group({x:AP[0]+6,y:AP[1]+104,order:6});okb.add(S.paper(G.ellipse(0,0,74),{color:'#f6efdd',to:'#dccba2',lift:20,thick:6}),S.paper(G.ellipse(0,0,61),{color:'#43b06a',to:'#23804a',lift:2,thick:1}),S.paper(D.check,{x:0,y:0,s:.4,color:'#fffdf6',lift:6,thick:3,px:0,py:0}));okb.from(trc,{s:.05,rot:-40},.45,'back').exit(tbu-.02,{s:.2,a:0},.26);S.sfx(trc,'pop',.6);
 // the whole head, same cut, same way round. 1 hero = 4 head
 const HDX=262,HDY=905,hd=S.group({order:10,px:HDX,py:HDY});const Q=(d,o)=>{const n=S.paper(d,{res:1.15,...o});hd.add(n);return n};
 Q('M262 380 L262 560 C240 610 196 648 168 690 C160 706 176 720 204 726 C212 738 206 752 196 770 C184 790 186 806 204 814 L330 822 L330 862 L204 862 C184 872 184 894 200 910 C222 926 216 940 204 962 C190 1000 200 1046 244 1072 C300 1100 372 1106 420 1140 C452 1168 456 1240 440 1460 L980 1460 C962 1290 950 1160 984 1040 C1020 940 1090 860 1100 700 L1100 380Z',{color:C.skin,to:C.skin2,lift:30,thick:7,res:1});
 Q('M300 380 L300 600 C286 640 262 690 252 726 C246 760 236 790 238 806 L330 806 L330 872 L238 872 C228 890 246 912 246 934 C236 980 236 1020 262 1046 C320 1070 392 1080 446 1120 C484 1160 484 1240 470 1460 L930 1460 C912 1290 900 1160 936 1030 C970 930 1040 850 1050 690 L1050 380Z',{color:C.flesh2,to:C.muscle2,lift:2,thick:0,rim:-1,res:1,paint:c=>{lines(c,[[880,720,850,1000,880,1330],[920,720,890,1000,920,1330],[840,720,815,1000,840,1330]],'rgba(70,14,26,.25)',12)}});
 // air spaces: nose, mouth, throat, windpipe
 const air=Q('M268 400 L618 400 C666 520 684 640 682 740 C682 850 684 930 676 1000 C668 1060 652 1100 648 1160 L648 1460 L572 1460 L572 1150 C572 1090 580 1040 590 1000 C600 940 610 880 606 830 C596 790 560 760 500 752 L300 752 C262 750 244 780 226 800 L200 812 L200 866 L240 876 L262 900 L520 960 L600 1000 L560 860 L300 740 L300 700 L236 700 C226 680 242 560 268 400Z',{color:'#cfe3fb',to:'#86b4ee',lift:0,thick:0,rim:-1,rough:.6});
 // spine
 for(let i=0;i<7;i++)Q(G.rrect(716-i*2,612+i*108,92,86,20),{color:C.cort,to:'bone',lift:10,thick:4});
 // roof of the mouth and soft palate, upper tooth
 Q('M262 690 C330 676 420 678 500 690 C560 700 608 740 622 800 C628 836 616 852 604 838 C592 800 560 762 500 752 C420 742 330 744 300 756 C280 770 268 780 258 776 C250 750 248 712 262 690Z',{color:'gum',to:C.flesh2,lift:12,thick:4});
 Q('M276 704 C340 692 420 694 486 704 C500 710 496 728 482 730 C420 726 340 728 300 738 C278 742 264 716 276 704Z',{color:C.cort,to:'bone',lift:2,thick:1});
 Q('M268 706 C286 712 288 742 280 770 C274 800 264 826 256 834 C246 836 240 826 242 806 C244 770 248 726 268 706Z',{color:'enamel',to:'dentin',lift:8,thick:3});
 Q('M330 664 C360 646 440 650 520 664 C534 672 520 684 500 682 C440 676 380 680 344 684 C324 684 318 672 330 664Z',{color:'gum',to:C.flesh2,lift:8,thick:3});
 // lower jaw and its tooth
 Q('M246 906 C262 896 296 896 304 910 C318 950 330 1000 320 1040 C310 1068 262 1072 246 1046 C232 1010 238 950 246 906Z',{color:C.cort,to:'bone',lift:12,thick:4});
 // swelling, tongue. 0 rest, 1 swollen
 const pt=(a)=>G.smooth(a)[0];const res=(p,n=170)=>{const L=[0],q=[...p,p[0]];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const o=[];let j=1;for(let i=0;i<n;i++){const d=L[L.length-1]*i/n;while(L[j]<d)j++;const u=(d-L[j-1])/((L[j]-L[j-1])||1);o.push([lerp(q[j-1][0],q[j][0],u),lerp(q[j-1][1],q[j][1],u)])}return o};
 const tg0=[[306,900],[330,868],[400,820],[480,812],[556,846],[598,920],[600,990],[572,1050],[500,1062],[420,1040],[350,1010],[312,960]],tg1=[[318,850],[350,806],[420,768],[500,764],[590,786],[655,850],[674,930],[640,1030],[540,1060],[440,1020],[370,970],[326,910]];
 const ton=multi([res(pt(tg0)),res(pt(tg1))],{color:C.tongue,to:C.tongue2,lift:16,thick:5,res:1.15,seed:9},26);hd.add(ton);
 const sw0=[[312,985],[330,975],[350,985],[360,1005],[352,1025],[332,1032],[314,1020],[306,1000]],sw1=[[322,896],[388,908],[452,966],[520,1022],[516,1080],[440,1112],[340,1104],[304,1010]];
 const swl=multi([res(pt(sw0)),res(pt(sw1))],{color:'#e6565b',to:'#a92a33',lift:10,thick:4,res:1.15,seed:19,rough:2},26);hd.add(swl);
 const swg=multi([res(pt(sw0.map(([x,y])=>[lerp(332,x,.3),lerp(1003,y,.3)]))),res(pt(sw1.map(([x,y])=>[lerp(392,x,.56),lerp(1012,y,.56)+((x*7+y*3)%23-11)])))],{color:'#f2bf47',to:'#e08a2c',lift:4,thick:2,res:1.15,seed:29,rough:2},26);hd.add(swg);
 Q('M262 1006 C250 1010 244 960 246 920 C246 892 238 876 250 868 C264 866 270 890 278 916 C284 950 280 1000 262 1006Z',{color:'enamel',to:'dentin',lift:8,thick:3});
 Q('M560 1040 C580 1010 588 980 606 962 C620 968 612 1010 596 1050 C586 1076 566 1070 560 1040Z',{color:C.mucosa,to:C.flesh2,lift:8,thick:3});
 const hzoom=.95;hd.show(tbu).set(tbu-.01,{s:4,a:0,x:TX-HDX,y:TY+30-HDY}).to(tbu+.12,{a:1},.4,'sine').to(tbu,{s:1,x:0,y:0},hzoom,'io');H.to(tbu,{s:.25,x:HDX-TX,y:HDY-TY-30},hzoom,'io').to(tbu+.3,{a:0},.4,'sine');S.sfx(tbu,'whoosh',.7);
 [ton,swl,swg].forEach((n,i)=>n.set(-9,{m:0}).to(tsw+[0,.0,.05][i],{m:1},tbl-tsw+.35,'io'));S.sfx(tsw,'drop',.6);
 // breath: specks run down the throat, then stop dead at the pinch
 const bp=G.smooth([[236,650],[330,630],[480,620],[600,640],[650,720],[654,820],[648,920],[640,1010],[618,1100],[610,1200],[610,1360]],false)[0],bl=[0];for(let i=1;i<bp.length;i++)bl.push(bl[i-1]+Math.hypot(bp[i][0]-bp[i-1][0],bp[i][1]-bp[i-1][1]));const bpos=(q,l)=>{const d=clamp(l,0,q.l[q.l.length-1]-1);let j=1;while(q.l[j]<d)j++;const u=(d-q.l[j-1])/(q.l[j]-q.l[j-1]);return[lerp(q.p[j-1][0],q.p[j][0],u),lerp(q.p[j-1][1],q.p[j][1],u),Math.atan2(q.p[j][1]-q.p[j-1][1],q.p[j][0]-q.p[j-1][0])]};
 const breath={p:bp,l:bl},chev=(c,x,y,a,s,col)=>{c.save();c.translate(x,y);c.rotate(a);c.strokeStyle=col;c.lineWidth=8*s;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-9*s,-11*s);c.lineTo(5*s,0);c.lineTo(-9*s,11*s);c.stroke();c.restore()};
 const bd=S.dyn((c,t)=>{const LL=breath.l[breath.l.length-1],stopL=LL*.52;for(let i=0;i<14;i++){const u0=i*LL/14,tt=Math.min(t,tbl),k=clamp((t-tbl)/.3);let l=(u0+(tt-tbu)*230)%LL;if(t>tbl){if(l>stopL){l=l+(t-tbl)*230;if(l>LL)continue}else l=Math.min(stopL-((i*37)%5)*26,l+(t-tbl)*230)}const[x,y,a]=bpos(breath,l);c.globalAlpha=clamp(l/60)*clamp((LL-l)/80);chev(c,x,y,a,1,l<=stopL&&k>0?mix('#2a54a0','#c2303a',k):'#2a54a0')}});hd.add(bd);
 // breathing tube through the mouth, 72 hours
 const tpts=[[-190,858],[-60,850],[60,846],[180,842],[270,846],[380,800],[500,778],[590,800],[650,870],[656,960],[632,1060],[612,1160],[610,1290]];
 const tube=S.paper(G.strip(tpts,38),{color:'#ffd35c',to:'#e8a531',lift:14,thick:6,along:tpts,alongW:90,rough:.4,z:0,paint:c=>{c.strokeStyle='rgba(255,250,225,.75)';c.lineWidth=9;c.lineCap='round';c.beginPath();G.smooth(tpts,false)[0].forEach((p,i)=>i?c.lineTo(p[0]-4,p[1]-7):c.moveTo(p[0]-4,p[1]-7));c.stroke()}});hd.add(tube);
 tube.set(-9,{reveal:0}).to(twi+.1,{reveal:1},.7,'io');S.sfx(twi+.1,'slide',.7);
 const pin=S.glow({x:668,y:850,r:170,color:'#ff3b3b',blend:'source-over',a:0});hd.add(pin);pin.to(tbl,{a:.85},.18).to(tbl+.2,{a:.35},.16).to(tbl+.38,{a:.85},.16).to(twi+.35,{a:0},.35);
 const tp2=G.smooth(tpts,false)[0],tl2=[0];for(let i=1;i<tp2.length;i++)tl2.push(tl2[i-1]+Math.hypot(tp2[i][0]-tp2[i-1][0],tp2[i][1]-tp2[i-1][1]));
 hd.add(S.dyn((c,t)=>{const LL=tl2[tl2.length-1],q={p:tp2,l:tl2};if(t<twi+.7)return;for(let i=0;i<11;i++){const l=(i*LL/11+(t-twi)*260)%(LL-30),[x,y,a]=bpos(q,l);c.globalAlpha=clamp((t-twi-.7)/.25)*clamp(l/60)*clamp((LL-30-l)/60);chev(c,x,y,a,.85,'#1b3266')}}));
 const ck=K.clock(S,{x:880,y:760,r:92});ck.o.order=30;ck.from(tsw+.1,{s:.1,a:0},.4,'back');ck.parts.min.set(-9,{rot:0}).to(tsw+.1,{rot:360*4},tho7-tsw+.3,'io');ck.parts.hour.set(-9,{rot:300}).to(tsw+.1,{rot:420},tho7-tsw+.3,'io');
 const h72=numTag('72 h','intubated,\nthen recovered',{x:224,y:1188,vs:124,ss:36,order:36});h72.from(tho7,{y:'+=260',rot:9,a:0},.45,'back');S.sfx(tho7,'pop',.7);
 S.cam.to(tsw,{s:1.05,x:12,y:12},1.4,'sine');

 // ================= b8: who goes where =================
 const t8=B.b8.t0;
 const tm=t8+.12,tx=at('b8','ulcers')-.08,tor=at('b8','oral')-.12,tne=at('b8','Nerve')-.08,tbr=at('b8','breathing')-.08,tho8=at('b8','hospital')-.14,tnw=at('b8','now')-.05,tsw8=at('b8','swelling')-.05;
 S.cam.to(tm,{s:1,x:0,y:0},.5);
 ck.exit(tm-.02,{s:.1,a:0},.22);h72.exit(tm+.02,{y:'+=400',a:0},.24);
 hd.to(tm,{sx:.02,x:70},.22,'in');hd.t1=tm+.22;
 const FX=540,FY=868,fc=S.group({x:FX,y:FY,order:12});
 const N=202,half=[[N*.92,-430],[N*.99,-330],[N,-200],[N,-90],[N*.96,0],[N*.84,90],[N*.6,170],[N*.28,214]];
 const face=k=>res(pt([...half.map(([x,y])=>{const w=Math.exp(-(((y-18)/98)**2));return[x*(1+.36*k*w),y+12*k*w]}),[0,224],...half.slice().reverse().map(([x,y])=>[-x,y])]),210);
 // hair and ears behind, then neck with the windpipe and a collar
 fc.add(S.paper('M-236 -70 C-272 -200 -266 -470 0 -480 C266 -470 272 -200 236 -70 C218 -92 208 -150 206 -210 L-206 -210 C-208 -150 -218 -92 -236 -70Z',{color:'#4a3038',to:'#241823',lift:22,thick:6}));
 for(const d of[-1,1])fc.add(S.paper(G.tf(G.blob(0,0,34,60,{seed:4,amp:.08}),{x:d*212,y:-120,rot:d*8}),{color:mix(C.skin,C.skin2,.3),to:C.skin2,lift:10,thick:4,paint:c=>{c.strokeStyle='rgba(90,40,30,.45)';c.lineWidth=6;c.beginPath();c.ellipse(d*216,-120,14,34,d*8*R,0,7);c.stroke()}}));
 const neck=S.paper('M-118 120 L118 120 C116 230 128 300 210 372 L400 520 L400 640 L-400 640 L-400 520 L-210 372 C-128 300 -116 230 -118 120Z',{color:C.skin2,to:'#8a5039',lift:16,thick:4});fc.add(neck);
 const wp=k=>res([[-26,150],[26,150],[lerp(27,26,k),236],[lerp(27,5,k),286],[lerp(27,5,k),322],[27,380],[27,600],[-27,600],[-27,380],[lerp(-27,-5,k),322],[lerp(-27,-5,k),286],[lerp(-27,-26,k),236]],150);
 const wind=multi([wp(0),wp(1)],{color:'#cfe3fb',to:'#7fb0ee',lift:4,thick:2,seed:6,rough:.6,x:0},16);fc.add(wind);wind.from(tbr-.14,{a:0},.22,'out').set(-9,{m:0}).to(tbr+.14,{m:1},.35,'io');
 // breaths queue up above the pinch
 fc.add(S.dyn((c,t)=>{if(t<tbr)return;const al=clamp((t-tbr)/.2),k=clamp((t-tbr-.14)/.35);for(let i=0;i<(k<1?6:2);i++){const u=((t*1.1+i/6)%1),y=k<1?230+u*170:247+i*22+2.5*Math.sin(t*9),w=k<1?9:10-i*4;c.globalAlpha=al*(k<1?Math.sin(u*Math.PI):.95);c.strokeStyle=k<1?'#2a54a0':'#c2303a';c.lineWidth=k<1?7:6;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-w,y-w*.6);c.lineTo(0,y+w*.3);c.lineTo(w,y-w*.6);c.stroke()}}));
 const wred=S.glow({x:0,y:304,r:120,color:'#e02c34',blend:'source-over',a:0});fc.add(wred);wred.to(tbr+.1,{a:.8},.25).to(tbr+.5,{a:.4},.25).to(tbr+.8,{a:.85},.25).to(tbr+1.1,{a:.45},.25).to(tbr+1.4,{a:.85},.25);
 fc.add(S.paper('M-1000 660 L-1000 540 L-660 476 C-460 432 -270 398 -172 352 C-128 446 128 446 172 352 C270 398 460 432 660 476 L1000 540 L1000 660Z',{color:'blue2',to:'navy2',lift:16,thick:6,paint:c=>{c.strokeStyle='rgba(207,227,251,.55)';c.lineWidth=7;c.setLineDash([16,12]);c.beginPath();c.moveTo(-190,378);c.bezierCurveTo(-130,470,130,470,190,378);c.stroke();c.setLineDash([])}}));
 const fshape=multi([face(0),face(1)],{color:C.skin,to:mix(C.skin,C.skin2,.45),lift:24,thick:7,seed:5,rough:1.2},24);fc.add(fshape);
 const cheek=S.glow({x:150,y:22,r:138,color:'#d9323a',blend:'source-over',a:0});fc.add(cheek);
 // where the cheek would sit, mirrored from the healthy side
 const ghost=S.dyn((c,t)=>{c.strokeStyle='#fff3d6';c.lineWidth=6;c.lineCap='round';c.setLineDash([16,14]);c.beginPath();face(0).filter(p=>p[0]>40&&p[1]>-150&&p[1]<190).sort((a,b)=>a[1]-b[1]).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();c.setLineDash([])});fc.add(ghost);
 // eyes and brows: the face reacts to every sign
 const tsw0=Math.max(tm+.34,tsw8);
 for(const d of[-1,1]){const e=S.group({x:d*92,y:-168});
  e.add(S.paper(`M-46 4 C-30 -26 26 -28 46 2 C26 24 -26 26 -46 4Z`,{color:'#fff9ec',to:'#e8d9c4',lift:3,thick:1}),S.paper(G.ellipse(0,0,17),{color:'#5a3826',to:'#2c1a18',lift:0,thick:0,x:4,paint:c=>{c.fillStyle='#160d10';c.beginPath();c.arc(0,0,8,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-5,-6,4,0,7);c.fill()}}),S.paper('M-50 6 C-32 -34 28 -36 50 2 C30 -20 -28 -20 -50 6Z',{color:mix(C.skin2,'#3a1e20',.45),lift:3,thick:1}));
  e.set(-9,{sy:1});for(const q of[tm+.55,tor+.5,tbr+.7])e.to(q,{sy:.1},.07,'io').to(q+.08,{sy:d>0?.72:1},.1,'out');if(d>0)e.to(tsw0+.1,{sy:.72},.4,'back');fc.add(e);
  const b=S.paper(d<0?'M-54 6 C-34 -20 14 -26 52 -8 C54 -2 52 6 48 8 C16 -6 -26 -2 -50 16Z':'M54 6 C34 -20 -14 -26 -52 -8 C-54 -2 -52 6 -48 8 C-16 -6 26 -2 50 16Z',{x:d*94,y:-222,color:'#4a3038',to:'#2c1c26',lift:5,thick:2,px:0,py:0});b.to(tsw0+.08,{rot:d*15,y:-230},.4,'back').to(tbr,{rot:d*24,y:-238},.3,'back');fc.add(b)}
 fc.add(S.paper('M-38 -44 C-56 -34 -58 -10 -38 -4 C-22 -2 -14 8 0 8 C14 8 22 -2 38 -4 C58 -10 56 -34 38 -44 C24 -78 12 -140 7 -222 C4 -230 -4 -230 -7 -222 C-12 -140 -24 -78 -38 -44Z',{color:mix(C.skin,'#ffffff',.14),to:C.skin2,lift:8,thick:3,paint:c=>{c.fillStyle='rgba(74,28,24,.55)';for(const d of[-1,1]){c.beginPath();c.ellipse(d*17,-1,10,5,d*.25,0,7);c.fill()}}}));
 const m0=[[-86,42],[-44,20],[-14,14],[0,20],[14,14],[44,20],[86,42],[46,72],[0,84],[-46,72]],m1=[[-92,50],[-46,24],[-14,16],[0,22],[14,17],[46,26],[86,56],[46,82],[0,88],[-50,74]];
 const mouth=multi([res(pt(m0),120),res(pt(m1),120)],{color:'#b9474f',to:'#8f3040',lift:7,thick:3,seed:8,y:24},16);fc.add(mouth);
 const lipL=multi([res(pt([[-80,43],[0,40],[80,43],[0,49]]),60),res(pt([[-86,49],[0,44],[80,58],[0,60]]),60)],{color:'#4a1420',lift:0,thick:0,rim:0,shadow:0,rough:.3,seed:3,y:24},16);fc.add(lipL);
 const ulc=[[108,2,16],[134,34,10],[84,-30,10]].map(([x,y,r],i)=>{const g=S.group({x,y});g.add(S.paper(G.blob(0,0,r*1.7,r*1.35,{seed:i+2}),{color:'#6d1420',lift:3,thick:1}),S.paper(G.blob(0,0,r,r*.78,{seed:i+6}),{color:'#e9b949',lift:0,thick:0,rim:0}));fc.add(g);g.from(tx+i*.09,{s:.05},.35,'back');return g});
 S.sfx(tx,'tick',.6);
 fc.show(tm+.2).set(-9,{s:1.05}).set(tm+.19,{sx:.02}).to(tm+.2,{sx:1},.28,'soft').to(tor-.42,{x:272,s:1},.62,'io');fc.sway({rot:.6,period:5});S.sfx(tm+.05,'flip',.6);
 fshape.set(-9,{m:0}).to(tsw0,{m:1},.7,'back');cheek.to(tsw0,{a:.62},.7);ghost.show(tsw0+.2);
 // the 30% mark lands by the swelling, then becomes the sign on the clinic wall
 const t30=numTag('30%','swelling cut-off,\nexpert opinion',{x:856,y:1146,vs:112,ss:36,order:36});t30.from(tsw0+.16,{s:.2,a:0,x:'-=130',y:'-=150'},.42,'back').to(tho8-.3,{x:948,y:890,s:.42,a:0},.34,'io');const s30=S.tag('30%',{x:948,y:890,size:54,color:'yellow',lift:10,r:12});s30.o.order=36;s30.from(tho8-.1,{s:.4,a:0},.24,'back');S.sfx(tsw0+.24,'pop',.6);
 mouth.set(-9,{m:0}).to(tne,{m:1},.45,'back');lipL.set(-9,{m:0}).to(tne,{m:1},.45,'back');
 // numb patch on lip and chin
 const nb=[];for(let j=0;j<4;j++)for(let i=0;i<6-j;i++)nb.push([14+i*21+j*8,130+j*19,j+i]);
 const nerve=[[[180,-64],[176,20],[146,84],[96,112]],[[96,112],[70,102],[44,98]],[[96,112],[66,130],[30,138]],[[96,112],[82,146],[56,176]]].map(p=>G.smooth(p,false)[0]);
 const numb=S.dyn((c,t)=>{const u=clamp((t-tne)/.45),off=clamp((t-tne-.5)/.3),fl=t<tne+.5?1:off<1?(Math.sin(t*60)>0?1:.35):0;c.lineCap=c.lineJoin='round';for(const[w,col]of[[13,'rgba(70,30,20,.45)'],[8,mix('#8d8f98','#ffe06a',fl)]]){c.strokeStyle=col;nerve.forEach((p,k)=>{const q=k?clamp(u*2-1):clamp(u*2),n=Math.round((p.length-1)*q);if(n<1)return;c.lineWidth=w*(k?.72:1);c.beginPath();for(let i=0;i<=n;i++)i?c.lineTo(...p[i]):c.moveTo(...p[i]);c.stroke()})}
  for(const[x,y,k]of nb){const p=E.back(clamp((t-tne-.55-k*.03)/.3));c.fillStyle='#1b3266';c.globalAlpha=.8*clamp(p);c.beginPath();c.arc(x,y,6*Math.max(0,p),0,7);c.fill()}});fc.add(numb);S.sfx(tne,'snip',.5);
 // two destinations
 const glassP=(c,x,y,w,h,on)=>{c.fillStyle=on?'#ffe39a':'#27406f';c.beginPath();c.roundRect(x,y,w,h,5);c.fill();c.strokeStyle='rgba(20,30,60,.35)';c.lineWidth=4;c.beginPath();c.moveTo(x+w/2,y);c.lineTo(x+w/2,y+h);c.stroke()};
 const cl=S.group({x:822,y:944,order:14});cl.add(S.paper(G.rrect(-180,-206,360,206,8),{color:'cream',to:'#dccba2',lift:22,thick:6,paint:c=>{glassP(c,-150,-104,70,64,1);glassP(c,80,-104,70,64,1);c.fillStyle='#7a4a26';c.beginPath();c.roundRect(-46,-114,92,120,6);c.fill();c.fillStyle='#f2bf47';c.beginPath();c.arc(28,-52,6,0,7);c.fill()}}),S.paper('M-200 -206 L-176 -262 L176 -262 L200 -206 C176 -178 158 -178 134 -206 C110 -178 90 -178 66 -206 C44 -178 22 -178 0 -206 C-22 -178 -44 -178 -66 -206 C-90 -178 -110 -178 -134 -206 C-158 -178 -176 -178 -200 -206Z',{color:'yellow',to:'gold2',lift:12,thick:4}));
 const badge=S.group({x:0,y:-262});badge.add(S.paper(G.ellipse(0,0,66),{color:'#1b3266',to:'blue',lift:14,thick:5}),S.paper(D.mini,{x:-14,y:4,s:.66,color:'enamel',lift:4,thick:2,px:0,py:0}),S.paper('M-6 -52 L6 -52 L6 8 L-6 8Z M-6 12 L8 12 C12 34 4 50 -6 58Z',{x:34,y:2,rot:22,s:.86,color:'#dfe8f2',to:'sky',lift:5,thick:2,px:0,py:0}));cl.add(badge);
 const p1=S.paper(D.arrow,{x:586,y:874,s:.28,rot:-3,color:'yellow',to:'gold2',lift:14,thick:5,order:16,px:0,py:0});p1.from(tor+.16,{x:'-=90',a:0},.4,'back').sway({x:6,period:1.2});cl.from(tor-.2,{x:'+=460',rot:6},.6,'soft');S.sfx(tor-.2,'slide',.7);
 const hs=S.group({x:822,y:1312,order:15});hs.add(S.glow({x:0,y:-170,r:380,color:'#ffd98a',a:.55}),S.paper(G.rrect(-214,-196,428,196,8),{color:'#dbe8f8',to:'#9dbbe2',lift:22,thick:6,paint:c=>{for(const x of[-190,-120,64,134]){glassP(c,x,-160,54,52,1);glassP(c,x,-86,54,52,1)}}}),S.paper(G.rrect(-112,-336,224,336,8),{color:'#f4f8fd',to:'#b9cfec',lift:20,thick:6,paint:c=>{c.fillStyle='#1b3266';c.beginPath();c.roundRect(-62,-110,124,120,6);c.fill();c.fillStyle='#ffe39a';c.fillRect(-52,-100,48,110);c.fillRect(4,-100,48,110)}}));
 const crs=S.paper(G.add('M-22 -66 L22 -66 L22 -22 L66 -22 L66 22 L22 22 L22 66 L-22 66 L-22 22 L-66 22 L-66 -22 L-22 -22Z'?G.svg('M-22 -66 L22 -66 L22 -22 L66 -22 L66 22 L22 22 L22 66 L-22 66 L-22 22 L-66 22 L-66 -22 L-22 -22Z'):[]),{x:0,y:-224,color:'#e6565b',to:'#c02f3a',lift:10,thick:4,px:0,py:0});hs.add(crs);
 const p2=S.paper(D.arrow,{x:474,y:1196,s:.42,rot:4,color:'#e6565b',to:'#b92c38',lift:14,thick:5,order:16,px:0,py:0});p2.from(tho8,{x:'-=130',a:0},.35,'back').sway({x:7,period:.9});hs.from(tho8,{y:'+=520'},.5,'back');S.sfx(tho8,'whoosh',.7);S.sfx(tho8+.3,'thud',.6);
 crs.to(tnw,{s:1.22},.14,'out').to(tnw+.14,{s:1},.3,'spring').to(tnw+.5,{s:1.16},.14,'out').to(tnw+.64,{s:1},.3,'spring');

 // ================= b9: how thin the evidence is =================
 const t9=B.b9.t0,ttr=at('b9','trial')-.1,tca=at('b9','case')-.1,tex=at('b9','expert')-.1;
 for(const[n,o]of[[cl,{x:'+=480'}],[hs,{y:'+=520'}],[fc,{x:'-=700'}],[s30,{x:'+=480'}]])n.exit(t9-.26,o,.42);p1.exit(t9-.3,{a:0},.2);p2.exit(t9-.3,{a:0},.2);S.sfx(t9-.26,'whoosh',.5);
 const fr=S.group({x:540,y:604,s:1.07,order:16});fr.add(S.paper(G.strip([[0,-10],[-150,96]],7),{color:'#d9c79c',lift:6,thick:1}),S.paper(G.strip([[0,-10],[150,96]],7),{color:'#d9c79c',lift:6,thick:1}),S.paper(G.rrect(-222,86,444,420,10),{color:'#141c30',to:'#1c2c4e',lift:8,thick:0,rim:-1}));
 fr.add(S.dyn((c,t)=>{const g=c.createLinearGradient(-200,100,200,500);g.addColorStop(.3,'rgba(255,255,255,0)');g.addColorStop(.45,'rgba(255,255,255,.07)');g.addColorStop(.52,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-200,100,400,390)}));
 fr.add(S.paper(G.add(G.rrect(-240,68,480,456,14),G.rrect(-188,120,376,352,6)),{color:'#f2bf47',to:'#b97f1d',lift:20,thick:8,paint:c=>{c.strokeStyle='rgba(120,74,16,.55)';c.lineWidth=5;c.strokeRect(-216,92,432,408);c.strokeStyle='rgba(255,246,214,.6)';c.lineWidth=4;c.strokeRect(-200,108,400,376)}}));
 const plq=S.tag('Trials: 0',{x:0,y:584,size:72,color:'cream',lift:12,r:12});fr.add(plq);
 fr.from(ttr-.15,{y:'-=720'},.6,'soft');fr.sway({rot:1.3,period:3.4});fr.to(ttr+.3,{rot:5},.25,'out').to(ttr+.55,{rot:0},1,'spring');S.sfx(ttr+.25,'thud',.7);plq.from(ttr+.3,{s:.3,a:0},.35,'back');fr.to(at('b9',"It's")-.12,{x:780,y:592,s:.96},.6,'io');
 // the search: a glass runs over the empty frame and finds nothing
 const tte=at('b9','tested')-.12,mg=K.magnifier(S,{x:440,y:850,r:120,rot:-28});mg.o.order=19;Object.assign(mg.parts.ring.o,{color:'#eef4fb',to:'#8fb3e6'});Object.assign(mg.parts.handle.o,{color:'blue2',to:'blue'});mg.from(tte,{x:'+=560',y:'+=260'},.5,'soft').to(tte+.5,{x:640,y:830},.4,'io').to(tte+.9,{x:452,y:812},.34,'io').exit(at('b9',"It's")-.1,{x:'+=700',y:'+=360'},.36,'in');S.sfx(tte,'slide',.5);
 // leaning stack of single case reports
 const cols=['#dfe8f2','cream','#a9cdfa','#f1dca6','#dfe8f2','cream','#a9cdfa','#f1dca6','#dfe8f2'],rr=rng(21),stack=[];
 for(let i=0;i<9;i++){const w=360+rr()*50,n=S.paper(G.rrect(-w/2,-25,w,50,7),{x:270+(rr()-.5)*44+i*2,y:1282-i*50.5,rot:(rr()-.5)*3.2,color:cols[i],to:mix(cols[i],'navy',.18),lift:14,thick:4,order:17+i*.01,px:0,py:0,paint:c=>{c.fillStyle=PAL.navy;c.beginPath();c.arc(-w/2+38,-4,8,0,7);c.fill();c.beginPath();c.arc(-w/2+38,19,14,Math.PI,0);c.fill();c.font=font(34,700);c.textBaseline='alphabetic';c.fillText('1 case',-w/2+66,14);c.fillStyle='rgba(20,33,63,.26)';c.fillRect(-w/2+190,-5,w-230,9)}});const uu=lerp(at('b9',"It's")+.12,tex-.3,i/8);n.from(uu,{y:'-=760',rot:(rr()-.5)*60},.42,'in');if(i%2===0)S.sfx(uu+.38,'tap',.5);stack.push(n)}
 const bub=S.paper('M-130 -74 C-130 -100 -112 -112 -90 -112 L90 -112 C112 -112 130 -100 130 -74 L130 20 C130 46 112 58 90 58 L-10 58 L-52 104 L-50 58 L-90 58 C-112 58 -130 46 -130 20Z',{x:318,y:736,color:'yellow',to:'gold2',lift:22,thick:6,order:18,px:-52,py:104,paint:c=>{c.fillStyle=PAL.night;for(const X of[-62,14]){c.beginPath();c.arc(X+20,-6,22,0,7);c.fill();c.beginPath();c.moveTo(X-2,-8);c.quadraticCurveTo(X-2,-52,X+32,-62);c.lineTo(X+34,-48);c.quadraticCurveTo(X+16,-40,X+18,-14);c.fill()}}});
 bub.from(tex,{s:.05,rot:-30},.5,'back').sway({rot:1.6,period:3});S.sfx(tex,'pop',.6);

 // ================= b10: the order to remember =================
 const t10=B.b10.t0,ast=at('b10','Stop')-.02,adr=at('b10','draw')-.06,ari=at('b10','rinse')-.08,ast2=at('b10','stay')-.05,ato=at('b10','touch')-.12,atm=at('b10','tomorrow')-.15;
 stack.forEach((n,i)=>n.exit(t10-.48+(8-i)*.008,{y:'+=720',rot:'+=10'},.3));bub.exit(t10-.48,{y:'+=1000'},.32);fr.exit(t10-.48,{x:'+=620',rot:16},.34);S.sfx(t10-.45,'whoosh',.5);
 H.set(t10-.5,{s:1,a:1,x:0,y:760}).to(t10-.22,{y:0},.44,'soft');
 spillTo(t10-.5,2,.01,'lin',0);SP[0].set(t10-.5,{a:1}).to(ari-.3,{a:0},.5);SP[1].set(t10-.5,{a:1}).to(ari-.3,{a:0},.5);flush.set(t10-.5,{a:.55});cBlue.set(t10-.5,{wipe:0});cGold.set(t10-.5,{wipe:0});cRed.set(t10-.5,{wipe:0});jet.set(t10-.5,{a:0});rib.set(t10-.5,{a:0});pool.set(t10-.5,{a:0});shove(t10-.5,.7,.01,'lin');
 const e2=syringe('#f8cf5e','#eeb032','',IN-8);e2.parts.fluid.set(-9,{wipe:0});e2.show(t10-.22).set(t10-.23,{y:760}).to(t10-.22,{y:0},.44,'soft');
 const stop2=sign().from(ast+.06,{s:2.2,a:0,rot:-20},.2,'in');S.sfx(ast+.22,'thud',.8);stop2.exit(adr-.02,{s:.3,a:0},.2);
 const d2=ari-adr-.2;e2.parts.rod.to(adr,{x:OUT},d2,'io');e2.parts.fluid.to(adr+.1,{wipe:.4},d2-.1,'io');cGold.to(adr,{wipe:1},.12).to(ari-.28,{wipe:0},.2);flow(adr,ari-.05,-1);
 spillTo(adr+.05,1.2,d2,'io',.04);shove(adr+.05,0,d2,'io');flush.to(adr,{a:.24},d2+.6);S.sfx(adr,'slide',.7);
 e2.leave(ari-.24,.36);
 const s2=syringe('#b5d5fb','#6fa5ea','Saline',OUT-20);s2.enterS(ari+.08,.42);cBlue.to(ari+.4,{wipe:.8},.8,'sine');s2.push(ari+.4,160,.9,'sine');flow(ari+.8,ast2+.35,1,'rgba(255,255,255,.75)',190);S.sfx(ari+.4,'drop',.5);
 s2.leave(ast2,.42);
 // the evening, then the next morning, seen past the cut
 back.to(ast2-.25,{a:0},.5,'sine');
 const night=S.dyn(c=>{c.fillStyle='#0b1430';c.fillRect(-200,-200,1500,2400)},{order:-9});night.show(ast2-.4).set(-9,{a:0}).to(ast2-.3,{a:.62},.5,'sine').to(atm,{a:0},1.1,'sine');
 const st=rng(5);for(let i=0;i<15;i++){const sx=470+st()*580,sy=650+st()*170;if(Math.hypot(sx-770,sy-738)<128)continue;const n=S.paper(G.star(0,0,3,9+st()*8,4),{x:sx,y:sy,color:'#fff3cf',order:-8,lift:3,thick:1,px:0,py:0});n.from(ast2-.15+st()*.3,{s:.05},.3,'back').sway({rot:16,period:1.4+st(),phase:st()}).exit(atm+st()*.3,{s:.05,a:0},.35)}
 const mo=(()=>{const A=G.ellipse(0,0,96,96,120)[0].filter(p=>Math.hypot(p[0]-46,p[1]+16)>80),B2=G.ellipse(46,-16,80,80,120)[0].filter(p=>Math.hypot(p[0],p[1])<96),an=(p,x,y,o)=>{let a=Math.atan2(p[1]-y,p[0]-x)-o;while(a<0)a+=6.2832;while(a>=6.2832)a-=6.2832;return a};return[[...A.sort((p,q)=>an(p,0,0,-.35)-an(q,0,0,-.35)),...B2.sort((p,q)=>an(q,46,-16,-.35)-an(p,46,-16,-.35))]]})();
 const moon=S.paper(mo,{x:770,y:738,color:'#fff3cf',to:'#e3c98a',lift:22,thick:5,order:-7,px:0,py:0});moon.from(ast2-.3,{y:'+=260',x:'-=90',rot:-40},.6,'soft').exit(atm+.04,{x:'+=250',y:'+=300',rot:50},.6,'in');
 // phone, dotted line, morning sun
 const sun=S.paper(G.ellipse(0,0,132),{x:742,y:776,color:'#ffd35c',to:'#eda93a',lift:20,thick:5,order:-1,px:0,py:0});const sg=S.glow({x:742,y:776,r:640,color:'#ffc95a',a:0,order:-3}),ray=S.paper(G.star(0,0,150,196,16),{x:742,y:776,color:'#e2a02c',to:'#b9741d',lift:12,thick:3,order:-2,px:0,py:0});ray.from(atm+.25,{s:.4,y:'+=200'},.9,'soft');ray.to(atm,{rot:30},4,'lin');
 sun.from(atm,{y:'+=330'},1.1,'soft');sg.to(atm,{a:.85},1.2,'sine');S.sfx(atm,'whoosh',.4);
 const ph=S.group({x:838,y:1040,rot:6,order:33});ph.add(S.paper(G.rrect(-122,-216,244,432,36),{color:'#fbf6e8',to:'#dccfae',lift:30,thick:9}),S.paper(G.rrect(-102,-186,204,372,20),{color:'#1b3266',to:'#2a54a0',lift:0,thick:0,rim:-1}));
 const b1=S.paper('M-84 -150 C-84 -162 -76 -168 -66 -168 L58 -168 C70 -168 76 -162 76 -150 L76 -90 C76 -78 70 -72 58 -72 L-50 -72 L-78 -46 L-74 -72 C-80 -74 -84 -80 -84 -90Z',{color:'enamel',lift:6,thick:2,paint:c=>{c.save();c.translate(-34,-120);c.scale(.5,.5);c.beginPath();for(const p of G.svg(D.mini))p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fillStyle='#2a54a0';c.fill();c.restore();c.fillStyle='rgba(27,50,102,.4)';c.fillRect(2,-138,56,10);c.fillRect(2,-116,40,10)}}),b2=S.paper('M84 20 C84 8 76 2 66 2 L-46 2 C-58 2 -64 8 -64 20 L-64 72 C-64 84 -58 90 -46 90 L52 90 L80 116 L74 90 C80 88 84 82 84 72Z',{color:'yellow',lift:6,thick:2,paint:c=>{c.save();c.translate(10,48);c.scale(.26,.26);c.beginPath();for(const p of G.svg(D.check))p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fillStyle='#1b3266';c.fill();c.restore()}});ph.add(b1,b2);
 ph.from(ato,{y:'+=520',rot:24},.6,'soft').sway({rot:.8,period:4});b1.from(ato+.35,{s:.1},.35,'back');b2.from(atm+.1,{s:.1},.35,'back');S.sfx(ato,'slide',.6);S.sfx(ato+.4,'pop',.5);
 const link=S.dyn((c,t)=>{const p=E.io(clamp((t-ato-.25)/.6)),a=[tl(66,60)[0]+6,tl(66,60)[1]],b=[706,1010];c.fillStyle='#ffd35c';for(let i=0;i<=11;i++){const u=i/11;if(u>p)break;const x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u)-Math.sin(u*Math.PI)*70;c.beginPath();c.arc(x,y,7+1.5*Math.sin(t*4-i*.7),0,7);c.fill()}},{order:32});link.show(ato+.2);
 S.cam.to(atm+.2,{s:1.03},2,'sine');
};
