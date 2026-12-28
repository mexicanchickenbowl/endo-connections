// 31 Yellow tooth, closed canal. One idea runs through every picture: growth rings.
// Rings = dentin the pulp has laid down. Red core = living pulp. Dark core = necrotic pulp. The core never vanishes.
const M=require('../kit2/material.js');
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font,createCanvas,lit})=>{
const B=S.B,at=(b,w,n=0)=>S.at(b,w,n)-.1,svg=G.svg,TAU=Math.PI*2,END=S.dur+9,C=n=>PAL[n]||n;
S.opts.backdrop=[1,4,3];S.opts.frame=false;S.world('house');

// ================================================================== tools
const LO=+(process.env.KIT_LO||1);
const P0=.94,beat=t=>{const u=((t%P0)+P0)%P0/P0;return Math.exp(-(((u-.1)/.07)**2))+.5*Math.exp(-(((u-.34)/.08)**2))};
const pulse=(n,k,prop='s',w=beat)=>{const g=n.get.bind(n);n.get=(p,t)=>p===prop?g(p,t)*(1+k*w(t)):g(p,t);return n};
const share=(n,src)=>{n.bake=()=>src.bake();return n};
// shadows that fall on warm paper are warm, not navy
const warm=(n,v='#3a1405')=>{const b=n.bake;n.bake=()=>{const m=b();if(m._w!==v){m._w=v;for(const q of m.sh){const x=q.c.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-in';x.fillStyle=v;x.fillRect(0,0,q.c.width,q.c.height);x.restore()}}return m};return n};
const hexA=(c,a)=>{c=C(c);return`rgba(${parseInt(c.slice(1,3),16)},${parseInt(c.slice(3,5),16)},${parseInt(c.slice(5,7),16)},${a})`};
// light or shade painted once on its own bitmap, laid over the picture
const light=(box,draw,o={})=>{const[x0,y0,x1,y1]=box,r=o.res||.4;let cv;return S.dyn(c=>{if(!cv){cv=createCanvas(Math.ceil((x1-x0)*r),Math.ceil((y1-y0)*r));const q=cv.getContext('2d');q.scale(r,r);q.translate(-x0,-y0);q._r=r;draw(q)}c.globalCompositeOperation=o.blend||'screen';c.drawImage(cv,x0,y0,x1-x0,y1-y0);c.globalCompositeOperation='source-over'},o)};
const blur=(q,px)=>{q.filter=`blur(${(px*q._r).toFixed(1)}px)`};
const trace=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
const free=(box,draw,o={})=>lit.free(S,box,draw,o);
const rad=(c,x,y,r,stops)=>{const g=c.createRadialGradient(x,y,0,x,y,r);for(const[o,v]of stops)g.addColorStop(o,v);return g};
// n points at equal steps on an open line
const steps=(p,n)=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=L[L.length-1],o=[];let j=1;for(let i=0;i<n;i++){const d=T*i/(n-1);while(j<L.length-1&&L[j]<d)j++;const u=(d-L[j-1])/((L[j]-L[j-1])||1);o.push([lerp(p[j-1][0],p[j][0],u),lerp(p[j-1][1],p[j][1],u)])}return o};
const soft=(p,n=2)=>{for(let k=0;k<n;k++)p=p.map((v,i)=>{const a=p[(i-1+p.length)%p.length],b=p[(i+1)%p.length];return[(a[0]+2*v[0]+b[0])/4,(a[1]+2*v[1]+b[1])/4]});return p};
// closed outline as N points: starts at the top, first half runs to the bottom, second half back up, so outlines match point for point
const halves=(s,N=320)=>{let p=(typeof s==='string'?svg(s):s)[0];let a=0;p.forEach((q,i)=>{if(q[1]<p[a][1])a=i});p=[...p.slice(a),...p.slice(0,a)];let b=0;const my=Math.max(...p.map(q=>q[1]));let bd=1e9;p.forEach((q,i)=>{const d=(my-q[1])+Math.abs(q[0])*.4;if(d<bd){bd=d;b=i}});const h=N/2;return[...steps(p.slice(0,b+1),h+1).slice(0,h),...steps([...p.slice(b),p[0]],h+1).slice(0,h)]};
const mixP=(a,b,t,n=2)=>soft(a.map((p,i)=>[lerp(p[0],b[i][0],t),lerp(p[1],b[i][1],t)]),n);

// ================================================================== the hero: a yellow upper central incisor, crown down, cut open to its rings
// origin at the middle of the neck, crown to y 558, root tip at y -706
const T_OUT='M-172 0 C-186 70 -226 170 -232 300 C-236 400 -232 470 -214 520 C-204 548 -180 556 -140 558 C-60 566 60 564 150 552 C200 544 226 520 232 470 C240 380 222 200 176 60 C172 40 170 20 168 0 C160 -140 138 -330 96 -520 C78 -600 48 -690 14 -706 C-20 -712 -52 -640 -74 -560 C-126 -380 -160 -170 -172 0Z',
 T_WIN='M-124 0 C-140 80 -170 180 -168 270 C-166 350 -112 410 -10 414 C100 414 160 350 166 270 C168 180 142 80 128 0 C120 -150 104 -330 72 -500 C56 -580 36 -660 10 -672 C-14 -676 -40 -610 -56 -540 C-92 -370 -118 -160 -124 0Z',
 T_OLD='M-70 0 C-84 90 -108 170 -110 250 C-111 292 -100 322 -84 326 C-68 326 -58 288 -42 280 C-28 274 -18 304 -2 310 C14 312 24 276 40 274 C56 276 66 320 84 322 C102 320 110 290 108 250 C102 160 84 80 72 0 C62 -160 48 -360 30 -520 C22 -590 14 -650 6 -666 C-4 -670 -14 -640 -20 -590 C-36 -440 -58 -200 -70 0Z',
 threadP=(kk=1)=>{const l=[],r=[];for(let y=-690;y<=214;y+=8){const x=3+5*Math.sin(y/88)+(y<-560?(-560-y)*.03:0),w=(y>150?lerp(8.5,2,(y-150)/64):y<-600?lerp(5,3,(-600-y)/90):lerp(5.5,8.5,(y+600)/750))*kk;l.push([x-w,y]);r.unshift([x+w,y])}return[[...l,...r]]},THREAD=threadP();
const hOut=halves(T_OUT),hWin=halves(T_WIN),hOld=halves(T_OLD),hThr=halves(THREAD);
const NEW=4,OLD=3; // steps of old dentin outside the former pulp wall, steps of new dentin inside it
const CON=[hWin,...[...Array(OLD)].map((_,i)=>mixP(hWin,hOld,(i+1)/OLD,i===OLD-1?0:3)),...[...Array(NEW)].map((_,i)=>mixP(hOld,hThr,[.30,.56,.78,.93][i],i===NEW-1?0:3))];
const grow=(p,d)=>G.offset([p],d)[0];
// one step of the canyon: the sheet between contour i-1 and contour i
const RINGC=['#ffe2a0','#fbcb74','#efb14a','#d98f2b','#b5681d','#8c4615','#63280f'];
const ringPaint=(a,b,i,{tub=1,warm=0}={})=>c=>{const n=a.length,r=rng(i*7+3),fresh=i>OLD;
 // growth lines that follow the wall
 for(let k=1;k<7;k++)M.lines(c,[[...mixP(a,b,k/7,1),mixP(a,b,k/7,1)[0]]],{color:k%2?'#7c4c1e':'#fff3d4',w:k%3?1:1.8,a:fresh?.42:.2});
 // tubules, wall to wall
 const T=[],L=[];for(let k=0;k<n;k+=fresh?3:2){if(r()<(fresh?.35:.08))continue;const p=a[k],q=b[k],d=Math.hypot(p[0]-q[0],p[1]-q[1])||1,nx=-(p[1]-q[1])/d,ny=(p[0]-q[0])/d,w=(r()-.5)*4+d*.05*Math.sin(k/9),u=l=>[lerp(p[0],q[0],l)+nx*w*Math.sin(l*Math.PI),lerp(p[1],q[1],l)+ny*w*Math.sin(l*Math.PI)],e=fresh?.35+r()*.6:1;const z=[u(0),u(.35*e),u(.7*e),u(e)];T.push(z);L.push(z.map(([x,y])=>[x+1.1,y+1.3]))}
 M.lines(c,T,{color:'#6d3f17',w:1.1,a:(fresh?.34:.2)*tub});M.lines(c,L,{color:'#fff6dc',w:.9,a:(fresh?.3:.2)*tub});
 if(warm){c.save();c.globalCompositeOperation='source-atop';for(const[w,al]of[[70,.10],[40,.16],[18,.26]]){trace(c,[b]);c.lineWidth=w;c.lineJoin='round';c.strokeStyle=`rgba(255,96,40,${al*warm})`;c.stroke()}c.restore()}};
const corePaint=c=>{const g=c.createLinearGradient(-10,0,16,0);g.addColorStop(0,'rgba(120,4,14,.5)');g.addColorStop(.36,'rgba(255,196,120,.95)');g.addColorStop(.6,'rgba(255,90,40,.1)');g.addColorStop(1,'rgba(110,4,14,.6)');c.fillStyle=g;c.fillRect(-60,-720,120,960);const r=rng(6),V=[];for(const[o,k]of[[-2,1],[2.6,2]]){const q=[];for(let y=-680;y<=200;y+=12)q.push([3+5*Math.sin(y/88)+o+2.2*Math.sin(y/(19+k*5)+k),y]);V.push(q)}M.lines(c,V,{color:'#8c0f1e',w:1.6,a:.85});M.lines(c,V.map(q=>q.map(([x,y])=>[x-.9,y])),{color:'#ffd0b0',w:.8,a:.7});for(let i=0;i<300;i++){const y=-660+r()*860;c.fillStyle=r()>.35?'rgba(130,6,24,.6)':'rgba(255,226,190,.6)';c.beginPath();c.ellipse(3+5*Math.sin(y/88)+(r()-.5)*15,y,.8,2+r()*1.6,0,0,7);c.fill()}};
const canyon=(g,{zstep=70}={})=>{const o={rings:[]};
 o.pit=S.paper([grow(hOld,-8)],{color:'#360d0c',to:'#1b0608',lift:0,rim:0,plies:0,grainy:false,z:-zstep*10});g.add(o.pit);
 o.core=S.paper(threadP(1.18),{color:'#ff3c28',to:'#f0242a',lift:5,thick:2,rim:1,plies:0,grainy:false,z:-zstep*9.6,px:3,py:0,res:2,paint:corePaint});g.add(o.core);
 for(let i=CON.length-1;i>=1;i--){const n=S.paper(G.add([grow(CON[i-1],26)],[CON[i]]),{color:RINGC[i-1],to:mix(RINGC[i-1],'#7a3d12',.25),lift:15,thick:4,tex:.34,rough:.8,plies:0,grainy:false,seed:40+i,z:-zstep*(i-1)-zstep*.6,sh:.8,paint:ringPaint(CON[i-1],CON[i],i,{warm:i>OLD?(i-OLD)/NEW:0})});g.add(warm(n));o.rings[i]=n}
 return o};
// the whole tooth in one sheet, painted into any context: open = canyon showing, core = colour of the thread
const heroPaint=(c,{yel=YEL,open=true,core='#ff4a40',dead=false,lift=0,d=13,fat=1,live=false}={})=>{M.cut(c,T_OUT,{color:yel[0],to:yel[1],lift,rim:1.6,tex:.36,paint:crownPaint(svg(T_OUT),{yellow:yel===YEL})});shine(c,[[-186,206,13,92,.7,5],[-192,330,8,26,.6,2],[156,498,30,5.5,.5,-9]]);
 if(!open)return;CON.forEach((q,i)=>{const last=i===CON.length-1,k=last?(dead?'#0d0508':'#360d0c'):dead&&i>=OLD?mix(RINGC[i],'#2a1712',.45):RINGC[i];M.hole(c,[q],{color:k,to:mix(k,'#5a2508',.28),depth:d,rough:.7,lip:'rgba(255,238,196,.62)',sh:.7,tex:.34,paint:last?null:ringPaint(q,CON[i+1],i+1,{warm:dead?0:i>=OLD?(i-OLD+1)/NEW:0})})});
 if(!dead){c.save();c.lineCap='round';for(const[w,a,bl,cl]of[[34,.26,12,'255,44,18']]){c.filter=`blur(${bl*Math.hypot(c.getTransform().a,c.getTransform().b)}px)`;c.globalCompositeOperation='screen';c.strokeStyle=`rgba(${cl},${a})`;c.lineWidth=w;c.beginPath();c.moveTo(4,-600);c.bezierCurveTo(-4,-300,8,0,2,186);c.stroke()}c.restore()}
 M.cut(c,threadP(fat),{color:dead?'#22100f':core,to:dead?'#0d0506':mix(core,'#c01e20',.3),lift:4,rim:1,rough:.4,paint:live&&!dead?z=>{z.save();z.scale(1,1);corePaint(z);z.restore()}:null})};
// face of the crown and root: perikymata, developmental grooves, cement on the root
const YEL=['#ffcb45','#e8981c'],WHT=['#fbf5e6','#dcd6cb'];
const crownPaint=(out,{yellow=false,neck=0,h=558,w=232}={})=>c=>{const A=yellow?'#f4b032':'#efe9dc',Z=yellow?'#ffd862':'#ffffff';
 c.save();c.beginPath();c.rect(-w-60,neck-34,2*w+120,h+90);c.clip();
 M.plies(c,out,{n:3,step:15,first:.8,color:A,to:Z,lift:5,sh:.3,rough:.8,tex:.3});c.restore();
 // cement on the root
 const r=rng(5),root=[];for(let i=0;i<90;i++){const y=neck-20-i*8,x=w*.8;root.push([[-x,y],[-x*.4,y-6-r()*3],[x*.3,y+2],[x,y-7]])}M.lines(c,root,{color:'#7a4a1c',w:1.2,a:.24});M.lines(c,root.map(p=>p.map(([x,y])=>[x,y+2])),{color:'#fff3d4',w:1,a:.3});
 // perikymata: fine growth lines round the crown, closest at the neck
 const pk=[];for(let i=0;i<30;i++){const u=i/29,y=neck+10+u*h*.2+u*u*h*.62,p=[];for(let k=0;k<=12;k++){const x=(k/12-.5)*2*w;p.push([x,y+(x/w)**2*-22+20])}pk.push(p)}M.lines(c,pk,{color:yellow?'#8a4f10':'#7f7768',w:1.2,a:yellow?.17:.1});M.lines(c,pk.map(p=>p.map(([x,y])=>[x,y+2])),{color:'#fffdf4',w:1.1,a:yellow?.3:.4});
 // two shallow valleys between the lobes
 c.save();c.lineCap='round';c.filter='blur(9px)';for(const s of[-1,1]){const x=s*w*.38;for(const[dx,cl,lw]of[[0,yellow?'rgba(150,84,14,.24)':'rgba(120,122,140,.13)',34],[24,yellow?'rgba(255,255,240,.4)':'rgba(255,255,250,.5)',16]]){c.strokeStyle=cl;c.lineWidth=lw;c.beginPath();c.moveTo(x*.86+dx,neck+h*.44);c.quadraticCurveTo(x*1.06+dx,neck+h*.66,x*1.04+dx,neck+h*.88);c.stroke()}}c.restore();
 // glassy edge: darker enamel below a scalloped line
 c.save();const e=neck+h-74,sc=[];for(let k=0;k<=60;k++){const u=k/60;sc.push([(u-.5)*2*w*.98,e-24*Math.abs(Math.sin(u*Math.PI*3))+10*(2*u-1)**2])}c.beginPath();sc.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineTo(w+40,neck+h+40);c.lineTo(-w-40,neck+h+40);c.closePath();const q=c.createLinearGradient(0,e-30,0,neck+h);q.addColorStop(0,yellow?'rgba(176,104,20,.12)':'rgba(120,146,190,.14)');q.addColorStop(1,yellow?'rgba(160,88,14,.44)':'rgba(116,142,188,.5)');c.fillStyle=q;c.fill();c.restore();M.lines(c,[sc.map(([x,y])=>[x,y-2])],{color:'#ffffff',w:3,a:yellow?.34:.6})};
const star=(x,y,R,r,n=5,a0=-Math.PI/2)=>[[...Array(n*2)].map((_,i)=>{const a=a0+i*Math.PI/n,q=i%2?r:R;return[x+Math.cos(a)*q,y+Math.sin(a)*q]})];
const shine=(c,list)=>{for(const[x,y,rx,ry,a,rot=0]of list){M.cut(c,G.tf(G.blob(0,0,rx,ry,{seed:4,amp:.06}),{x,y,rot}),{color:'#ffffff',a,lift:0,rim:0,tex:.2})}};

// ================================================================== A  the smile
const smile=(o={})=>{const g=S.group({z:0,order:o.order??0}),X=548,Y=772,p={};
 // inside of the mouth
 g.add(S.paper(G.rect(-160,540,1400,960),{color:'#2b1119',to:'#12070d',lift:0,rim:0,plies:0,grainy:false,z:-900,paint:c=>{c.fillStyle=rad(c,540,1180,620,[[0,'rgba(120,40,46,.55)'],[1,'rgba(20,6,12,0)']]);c.fillRect(-160,540,1400,960)}}));
 // neighbours: the other central, the lateral, the canine; all white
 const CEN='M-168 -120 L-172 0 C-186 70 -226 170 -232 300 C-236 400 -232 470 -218 514 C-206 546 -170 552 -130 555 C-60 564 60 566 142 558 C196 552 214 540 222 508 C236 440 240 320 226 230 C214 150 186 60 172 0 L168 -120Z',
  LAT='M-122 -120 L-128 -6 C-142 60 -168 150 -172 270 C-174 370 -168 430 -150 462 C-132 488 -90 494 -40 498 C30 504 90 494 126 470 C156 446 168 380 168 300 C168 190 142 80 126 -6 L122 -120Z',
  CAN='M-150 -120 L-156 -30 C-176 70 -202 170 -196 290 C-190 390 -120 470 -30 540 C-10 552 14 552 32 538 C110 470 180 400 188 300 C194 180 172 60 154 -30 L148 -120Z';
 const nb=(d,x,y,w,h,z,sh,m=1)=>{const s=G.tf(svg(d),{sx:m}),n=S.paper(s,{x,y,z,color:'#fffcf4',to:'#e4dfd6',tex:.36,lit:.7,mottle:.4,lift:16,thick:6,rough:.8,plies:0,rich:false,px:0,py:0,paint:c=>{crownPaint(s,{h,w})(c);shine(c,m*x<0?[]:[[-w*.52,h*.34,w*.1,h*.2,.75,8],[-w*.6,h*.66,w*.055,h*.08,.6,8]])}});n.set(-1,{shade:sh});g.add(n);return n};
 p.can=nb(CAN,X+668,Y-44,196,540,-190,.42);p.lat2=nb(LAT,X-846,Y-14,172,498,-150,.5,-1);p.lat=nb(LAT,X+416,Y-6,172,498,-90,.16);p.cen=nb(CEN,X-466,Y+6,232,556,-60,.1,-1);
 // the yellow tooth, then the canyon behind its face
 const h=S.group({x:X,y:Y});p.h=h;g.add(h);p.c=canyon(h);
 p.face=S.paper(G.add(svg(T_OUT),[hWin]),{color:YEL[0],to:YEL[1],tex:.36,lit:.7,lift:20,thick:6,rough:.8,plies:0,rich:false,px:0,py:0,sh:.75,paint:c=>{crownPaint(svg(T_OUT),{yellow:true})(c);shine(c,[[-186,206,13,92,.7,5],[-192,330,8,26,.6,2],[156,498,30,5.5,.5,-9]])}});warm(p.face);h.add(p.face);
 // cut edge of the enamel, seen inside the window
 // glow of the core on the walls
 p.glow=light([-160,-420,170,330],q=>{q.lineCap='round';for(const[w,a,bl,cl]of[[86,.42,30,'255,54,28'],[36,.5,13,'255,70,34'],[12,.55,5,'255,120,70']]){blur(q,bl);q.strokeStyle=`rgba(${cl},${a})`;q.lineWidth=w;q.beginPath();q.moveTo(4,-400);q.bezierCurveTo(-4,-200,8,0,2,186);q.stroke()}},{z:-300,a:.8});h.add(p.glow);h.add(p.c.core);p.ember=light([-90,-420,96,260],q=>{q.lineCap='round';for(const[w,a,bl]of[[40,.34,12],[14,.4,4]]){blur(q,bl);q.strokeStyle=`rgba(255,96,40,${a})`;q.lineWidth=w;q.beginPath();q.moveTo(4,-400);q.bezierCurveTo(-4,-200,8,0,2,180);q.stroke()}},{z:-300,a:.8,res:.7});h.add(p.ember);
 // bone and gum, opened in front of the root
 const wave=(x0,x1,f)=>{const q=[];for(let x=x0;x<=x1;x+=10)q.push([x,f(x)]);return q};
 const ax=[[X-846,-14,150],[X-466,6,200],[X,0,190],[X+416,-6,150],[X+668,-44,176]]; // tooth axis, zenith offset, half width at the neck
 const margin=x=>{let y=1e9;for(const[cx,dy,w]of ax){const u=(x-cx)/w;const v=Y+dy-8+Math.max(0,Math.abs(u)-.18)**2*150;y=Math.min(y,v)}return Math.min(y,Y+176)};
 const mg=wave(-160,1240,margin),cutL=G.smooth([[X-210,870],[X-218,820],[X-232,748],[X-256,680],[X-280,590],[X-300,470]],false)[0],cutR=G.smooth([[X+304,470],[X+284,590],[X+260,680],[X+236,748],[X+222,820],[X+214,870]],false)[0];
 const boneS=[1,-1].map(m=>[[X+m*330,470],...G.smooth([[X+m*172,470],[X+m*173,600],[X+m*175,694],[X+m*184,738],[X+m*206,752],[X+m*230,738],[X+m*264,690],[X+m*300,600],[X+m*330,480]],false)[0]]);
 p.bone=S.paper(boneS,{color:'#ecd09a',to:'#c99c5c',lift:14,thick:5,z:14,rough:1.2,plies:0,sh:.8,paint:c=>{M.trabecle(c,boneS,{seed:12,pitch:46,open:.78,strut:.26,keep:([x,y])=>Math.abs(x-X)>186&&y<738});for(const s of[-1,1])M.lines(c,[[[X+s*176,480],[X+s*177,600],[X+s*180,740]]],{color:'#fff3d0',w:5,a:.7})}});g.add(p.bone);
 p.gum=S.paper([[...mg.filter(q=>q[0]<=X-212),...cutL,[-160,480]],[...cutR,...mg.filter(q=>q[0]>=X+216),[1240,480]]],{color:'#e59aa0',to:'#c4606e',lift:20,thick:8,z:26,rough:1.4,plies:0,sh:.75,paint:c=>{const r=rng(9);
   // free gingiva: a paler rolled edge
   for(const[d,cl,a]of[[30,'#e79aa0',.55],[16,'#f3b8b6',.6]]){c.save();c.beginPath();const up=wave(-160,1240,x=>margin(x)-d-8*Math.sin(x/37));up.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));wave(-160,1240,x=>margin(x)+30).reverse().forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.shadowColor='rgba(60,8,20,.5)';c.shadowBlur=10;c.shadowOffsetY=-3;c.fillStyle=hexA(cl,a);c.fill();c.restore()}
   for(let i=0;i<1500;i++){const x=-160+r()*1400,y=500+r()*300;if(y>margin(x)-34)continue;const q=1.2+r()*2.2;c.fillStyle='rgba(96,16,34,.26)';c.beginPath();c.ellipse(x,y,q*1.3,q,0,0,7);c.fill();c.fillStyle='rgba(255,220,214,.34)';c.beginPath();c.ellipse(x+1.2,y+1.7,q,q*.7,0,0,7);c.fill()}
   for(const[x,y,d,l]of[[60,520,80,190],[250,500,95,150],[860,500,84,160],[1010,520,100,170]])M.vessels(c,{from:[x,y],dir:d,len:l,w:6,color:'#8e2b3b',seed:x,depth:4,a:.5,lift:1.4})}});g.add(p.gum);
 // light on the subject
 p.pool=light([-100,500,1180,1500],q=>{q.fillStyle=rad(q,480,900,520,[[0,'rgba(255,214,130,.13)'],[.6,'rgba(255,200,110,.06)'],[1,'rgba(255,200,110,0)']]);q.fillRect(-100,500,1280,1000)},{z:20});g.add(p.pool);
 // lips: dark, close to us, cropped by the frame
 const upL=G.smooth([[-200,1130],[-96,1040],[0,880],[120,740],[310,648],[540,620],[770,648],[960,740],[1080,880],[1176,1040],[1280,1130]],false)[0],loL=G.smooth([[-200,1130],[-60,1216],[90,1304],[300,1372],[540,1392],[780,1372],[990,1304],[1140,1216],[1280,1130]],false)[0];
 const lipPaint=(edge,s,seed)=>c=>{const r=rng(seed);for(const[d,cl]of[[34,'#6d2233'],[78,'#7c2a3b'],[128,'#6a2132']]){const l=edge.map(([x,y])=>[x,y+s*d+8*Math.sin(x/70+d)]);M.cut(c,[[...l,[1300,s*1400+900],[-220,s*1400+900]]],{color:cl,to:mix(cl,'#1c0a14',.45),lift:7,rim:1,tex:.5,rough:1.4})}
  const cr=[];for(let i=0;i<120;i++){const k=Math.floor(r()*(edge.length-1)),[x,y]=edge[k],l=40+r()*120,dx=(x-540)*.1*(.6+r()*.7);cr.push([[x,y+s*(8+r()*20)],[x+dx*.5,y+s*l*.5],[x+dx,y+s*l]])}M.lines(c,cr.slice(0,64),{color:'#260a14',w:7,a:.26,taper:true});M.lines(c,cr.slice(0,64).map(p=>p.map(([x,y])=>[x+5,y+2])),{color:'#d98890',w:5,a:.09,taper:true})};
 p.up=S.paper([[...upL,[1300,440],[-220,440]]],{color:'#59192a',to:'#2c0e1a',lift:34,thick:9,z:60,rough:1.6,plies:0,sh:.85,paint:lipPaint(upL,-1,3)});
 p.lo=S.paper([[...loL,[1300,1640],[-220,1640]]],{color:'#5d1b2c',to:'#260b16',lift:34,thick:9,z:78,rough:1.6,plies:0,sh:.85,paint:lipPaint(loL,1,8)});
 g.add(p.up,p.lo);
 g.p=p;return g};
const A=smile(),tb1=B.b1.t0,tq2=B.b2.t0,tThat=at('b3','That')-.12,tq4=B.b4.t0;
{const p=A.p,ty=Math.max(.16,at('b1','Yellow')),tc=at('b1','closed'),tp=at('b1','pulp'),ta=at('b1','alive');
 // light runs over the yellow enamel
 p.glint=S.dyn((c,t)=>{const u=clamp((t-ty)/.95);if(u<=0||u>=1)return;c.save();c.beginPath();for(const q of G.add(svg(T_OUT),[hWin])){q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.clip('evenodd');c.globalCompositeOperation='screen';const x=lerp(-520,520,E.io(u)),g=c.createLinearGradient(x-120,0,x+120,60);g.addColorStop(0,'rgba(255,246,200,0)');g.addColorStop(.5,'rgba(255,248,214,.85)');g.addColorStop(1,'rgba(255,246,200,0)');c.fillStyle=g;c.fillRect(-300,-760,600,1360);c.restore()},{z:4});p.h.add(p.glint);
 // on "closed" the rings draw tight, one after another
 const R=p.c.rings,n=R.length-1;for(let i=1;i<=n;i++){const t=tc-.12+(i-1)*.085;R[i].to(t,{s:.955},.13,'out').to(t+.13,{s:1},.34,'back');S.sfx(t+.05,i===n?'tap':'tick',.35+.04*i)}
 // the core answers
 p.c.core.to(tp-.05,{sx:1.35},.3,'back');p.glow.to(tp-.05,{a:.9},.5,'io').to(ta-.05,{a:1.05},.3,'back');pulse(p.c.core,.35,'sx',t=>t>tp?beat(t):.5*beat(t));pulse(p.glow,.4,'a');pulse(p.ember,.5,'a');p.ember.to(tp-.05,{a:1.1},.4,'io');
 S.sfx(tp,'thud',.4);S.sfx(ta,'thud',.5);
 A.to(tq2-.1,{a:0},0).to(tThat+.32,{a:1},0);A.hide(tq4+.3);
 // when it comes back it is still white; the yellow spreads from inside
 p.white=S.paper(G.add(svg(T_OUT),[hWin]),{color:'#fbf3e0',to:'#ece2cc',tex:.36,lit:.7,lift:21,thick:6,rough:.8,plies:0,rich:false,px:0,py:0,sh:0,shadow:0,paint:c=>{crownPaint(svg(T_OUT))(c);shine(c,[[-186,206,13,92,.7,5],[-192,330,8,26,.6,2],[156,498,30,5.5,.5,-9]])}});p.white.show(tq2);const te=at('b3','explain')-.1;p.white.to(te,{a:0},at('b3','yellow')+.1-te,'io');p.h.add(p.white);
 A.px=548;A.py=900;A.to(tq2,{s:1.22},0).to(tThat+.32,{s:1},1.5,'soft');
 S.cam.to(.05,{z:95,y:30},tq2-.45-.05,'sine').to(tq2-.1,{z:0,y:0},0)}

// ================================================================== the living core grows over the stage, then shrinks to where the story goes on
const tissue=(()=>{const q=[];for(let j=0;j<180;j++){const a=j/180*TAU,m=1+.02*Math.sin(3*a+1)+.014*Math.sin(5*a);q.push([Math.cos(a)*790*m,Math.sin(a)*790*m])}return S.paper([q],{color:'#e4594f',to:'#b32f35',lift:30,thick:9,rough:1,plies:0,grainy:false,res:.7,px:0,py:0,sh:.8,paint:c=>{const r=rng(15);c.fillStyle=rad(c,-80,-90,760,[[0,'rgba(255,160,124,.6)'],[.5,'rgba(230,80,70,.1)'],[1,'rgba(90,10,24,.5)']]);c.fillRect(-820,-820,1640,1640);
  for(let i=0;i<1700;i++){const a=r()*TAU,d=Math.sqrt(r())*760,x=Math.cos(a)*d,y=Math.sin(a)*d,l=7+r()*10;c.save();c.translate(x,y);c.rotate(a+1.57+(r()-.5));c.fillStyle=r()>.45?'rgba(120,20,44,.55)':'rgba(255,196,176,.45)';c.beginPath();c.ellipse(0,0,l,2.6+r()*2,0,0,7);c.fill();c.restore()}
  for(const[x,y,d,l,k]of[[-700,-300,20,900,'#b01f30'],[-600,420,-28,820,'#7d3a78'],[720,-420,150,760,'#c9303c'],[640,520,205,800,'#b01f30'],[0,-760,95,600,'#7d3a78']])M.vessels(c,{from:[x,y],dir:d,len:l,w:17,color:k,seed:Math.abs(x),depth:5,lift:5,a:.85});c.fillStyle=rad(c,0,0,300,[[0,'rgba(255,74,44,1)'],[.45,'rgba(246,60,44,.75)'],[1,'rgba(230,60,50,0)']]);c.fillRect(-300,-300,600,600)}})})();tissue.hide(-1);
const coreWipe=(t0,a,z,d1=.32,d2=.46)=>{const n=share(S.paper([[[-790,-790],[790,-790],[790,790],[-790,790]]],{order:20,px:0,py:0,lift:30}),tissue);n.set(-1,{x:a[0],y:a[1],s:.012,sx:.7,lift:0});n.show(t0);n.to(t0,{x:540,y:985,s:1,sx:1,lift:34},d1,'in').to(t0+d1+.03,{x:z[0],y:z[1],s:.004,sx:z[2]??1,lift:3},d2,'io');n.hide(t0+d1+.03+d2);S.sfx(t0+.04,'whoosh',.7);return n};
coreWipe(tq2-.44,[552,800],[540,985]);

// ================================================================== B  twenty pulps on a rack, one inflamed
const rackSet=(o={})=>{const g=S.group({order:o.order??0}),p={cells:[]},PW=108,W=94,HT=336,ROW=[944,1318],HOT=[1,3],cx=c=>PW*(c+.5);
 // a pulp as it comes out of its canal: horns, crown, long root, its nerve and vessels
 const PUL='M-2 -150 C-12 -146 -13 -110 -15 -70 C-18 -10 -25 40 -29 84 C-32 112 -33 136 -28 146 C-23 154 -17 138 -13 126 C-9 118 -6 132 -1 142 C3 150 8 130 12 124 C17 120 21 142 26 148 C33 150 34 120 31 88 C27 44 19 -8 15 -70 C12 -112 10 -148 -2 -150Z',pul=svg(PUL);
 const paintP=hot=>c=>{const r=rng(hot?5:3);c.fillStyle=rad(c,0,60,190,hot?[[0,'rgba(255,196,96,.95)'],[.3,'rgba(255,92,36,.8)'],[1,'rgba(150,6,24,.5)']]:[[0,'rgba(255,222,200,.6)'],[1,'rgba(214,66,84,.2)']]);c.fillRect(-60,-170,120,340);
   M.lines(c,[-9,-3,4,10].map((x,i)=>[[x*.3,-146],[x*.8+2*Math.sin(i),-60],[x*1.2,30],[x*2,120]]),{color:hot?'#7d0612':'#fff0e8',w:1.4,a:.5});
   M.vessels(c,{from:[-2,-140],dir:91,len:250,w:hot?7:4.4,color:hot?'#8f0716':'#c22a3c',seed:hot?7:4,depth:4,curl:.5,spread:.32,lift:2});if(!hot)M.vessels(c,{from:[3,-140],dir:89,len:230,w:3,color:'#5a72b8',seed:9,depth:3,curl:.5,spread:.3,lift:1.5});
   if(!hot){for(let i=0;i<70;i++){const y=-140+r()*286,x=(r()-.5)*56;c.fillStyle='rgba(140,40,80,.4)';c.beginPath();c.ellipse(x,y,1.7,1.2,r()*3,0,7);c.fill()}return}
   const cell=(x,y,q)=>{c.fillStyle='rgba(60,6,30,.35)';c.beginPath();c.arc(x+.5,y+.8,q,0,7);c.fill();c.fillStyle=r()>.25?'#6d2f8c':'#8d4aa6';c.beginPath();c.arc(x,y,q,0,7);c.fill();c.fillStyle='rgba(236,200,255,.6)';c.beginPath();c.arc(x-q*.3,y-q*.35,q*.3,0,7);c.fill()};
   for(const[X,Y,n,w]of[[-2,-112,16,5],[1,-70,22,6],[-6,-28,26,8],[7,2,30,9],[-12,34,34,10],[10,54,34,10],[-17,86,30,8],[2,98,34,10],[20,104,26,7],[-24,128,14,4],[24,132,14,4]])for(let i=0;i<n;i++){const a=r()*TAU,d=Math.sqrt(-2*Math.log(1-r()*.98))*w*.62;cell(X+Math.cos(a)*d,Y+Math.sin(a)*d*1.5,1.15+r()*.55)}};
 const mkP=(hot,res)=>S.paper(pul,{color:hot?'#ff5a34':'#ff9a8e',to:hot?'#c3101c':'#e2566a',lift:9,thick:3,rough:.5,plies:0,rich:false,tex:.35,px:0,py:0,res,paint:paintP(hot)});
 p.src=mkP(false,.8);g.add(p.src);p.src.hide(-1);
 // rack: walnut, two rows of arched wells lined with ivory
 const well=(x,y,w,h)=>{const q=[],R=w/2;for(let k=0;k<=20;k++){const a=Math.PI*(1+k/20);q.push([x+Math.cos(a)*R,y-h+R+Math.sin(a)*R])}return[...q,[x+R,y],[x-R,y]]};
 const wells=[];for(let r=0;r<2;r++)for(let c=0;c<10;c++)wells.push(well(cx(c),ROW[r],W-8,HT));p.n=wells.length;
 p.back=S.paper(G.rect(-160,520,1400,1000),{color:'#fff1cf',to:'#f0d39a',lift:0,rim:0,plies:0,grainy:false,rich:false,z:-190,paint:c=>{for(let r=0;r<2;r++)for(let k=0;k<10;k++){const x=cx(k),d=c.createRadialGradient(x,ROW[r]-HT*.52,10,x,ROW[r]-HT*.52,190);d.addColorStop(0,'rgba(255,253,240,.95)');d.addColorStop(1,'rgba(214,150,70,.35)');c.fillStyle=d;c.fillRect(x-54,ROW[r]-HT-10,108,HT+20);M.lines(c,[0,1,2,3,4,5].map(i=>[[x-40,ROW[r]-40-i*48],[x-34+(i%2)*5,ROW[r]-40-i*48]]),{color:'#7a5320',w:2,a:.6})}}});g.add(p.back);
 // dentin walls that close in on every pulp, each inside its own well
 let wl=null;const mkW=(m,sd)=>{const w=64,h=HT+30,cv=createCanvas(Math.ceil(w*1.7*LO),Math.ceil(h*1.7*LO)),c=cv.getContext('2d');c.scale(1.7*LO,1.7*LO);if(m>0){c.translate(w,0);c.scale(-1,1)}const q=[];for(let i=0;i<=30;i++){const u=i/30;q.push([49-7*u-2.6*Math.sin(u*9+sd)-1.4*Math.sin(u*21+sd*2),u*h])}for(let k=0;k<3;k++)M.cut(c,[[[0,0],...q.map(([x,y])=>[x-k*11,y]),[0,h]]],{color:['#d98f34','#f3b860','#ffdc98'][k],to:['#b5691e','#dc9640','#f2bd68'][k],lift:7,rim:1.1,rough:.4,tex:.4,paint:z=>{for(const d of[4,8])M.lines(z,[q.map(([x,y])=>[x-k*11-d,y])],{color:'#8f5a1c',w:1.2,a:.4})}});return cv};
 p.walls=S.dyn((c,t)=>{const u=p.walls.get('m',t);if(u<=0)return;if(!wl)wl=[0,1,2].map(i=>[mkW(-1,i*2.1),mkW(1,i*2.1+1)]);p.cells.forEach(({x,r,c:k},i)=>{const y=ROW[r],d=50*(1-u);c.save();c.beginPath();c.rect(x-43,y-HT-4,86,HT+4);c.clip();const[a,b]=wl[(k+r)%3];c.drawImage(a,x-54-d,y-HT-14,64,HT+30);c.drawImage(b,x-10+d,y-HT-14,64,HT+30);c.restore()})},{z:-60});
 // twenty pulps
 for(let r=0;r<2;r++)for(let c=0;c<10;c++){const hot=r===HOT[0]&&c===HOT[1],x=cx(c),y=ROW[r]-HT*.46,n=share(S.paper(pul,{lift:11,px:0,py:0}),p.src);n.k.x=[{t:-1e9,d:0,a:x,b:x,e:E.lin}];n.k.y=[{t:-1e9,d:0,a:y,b:y,e:E.lin}];n.k.z=[{t:-1e9,d:0,a:-90,b:-90,e:E.lin}];{const v=(r*10+c)*2.399,m=Math.sin(v*3)>.1?-1:1,w=.93+.12*Math.abs(Math.sin(v*1.7)),h=.96+.06*Math.cos(v*2.3),q=2.2*Math.sin(v);for(const[k,a]of[['sx',m*w],['sy',h],['rot',q]])n.k[k]=[{t:-1e9,d:0,a,b:a,e:E.lin}]}g.add(warm(n));p.cells.push({n,x,y,r,c,hot})}
 g.add(p.walls);
 const Z=[[[-160,520],[1240,520],[1240,1520],[-160,1520]]];
 p.rack=warm(S.paper([...Z,...wells],{color:'#5e3520',to:'#321a10',lift:30,thick:11,z:0,rough:.9,plies:0,rich:false,sh:.9,paint:c=>{const r=rng(6),L=[],f=noise1(4);for(let k=0;k<70;k++){const y=560+k*13,q=[];for(let x=-160;x<=1240;x+=28)q.push([x,y+9*f(x/170+k*.23)+5*Math.sin(x/240+k*.3)]);L.push(q)}M.lines(c,L,{color:'#1f0e07',w:2.2,a:.45});M.lines(c,L.filter((_,i)=>i%2).map(q=>q.map(([x,y])=>[x,y+2.4])),{color:'#b57a4a',w:1.4,a:.35});
   for(const w of wells){const o=G.offset([w],7)[0];M.lines(c,[[...o,o[0]]],{color:'#d9a24a',w:4,a:.95,emboss:.6});const o2=G.offset([w],2.5)[0];M.lines(c,[[...o2,o2[0]]],{color:'#1a0b05',w:2,a:.6})}
   for(const y of[964,1338]){M.cut(c,G.rect(-160,y,1400,14),{color:'gold',to:'gold2',lift:5,rim:1.2});for(let k=0;k<20;k++){const x=k*54;M.cut(c,G.ellipse(x,y+7,3.6,3.6,12),{color:'#7a4c10',lift:1,rough:0,tex:0})}}}}),'#2a1206');g.add(p.rack);
 // glass front
 p.glass=light([-160,540,1240,1440],q=>{for(const[x,w,a]of[[120,150,.20],[300,44,.14],[760,90,.10]]){const d=q.createLinearGradient(x,0,x+w,0);d.addColorStop(0,`rgba(235,246,255,${a})`);d.addColorStop(1,'rgba(235,246,255,.02)');q.fillStyle=d;q.beginPath();q.moveTo(x+150,540);q.lineTo(x+w+150,540);q.lineTo(x+w-120,1440);q.lineTo(x-120,1440);q.closePath();q.fill()}},{z:40});g.add(p.glass);
 // everything else steps back when the one is found
 p.dim=light([-160,520,1240,1480],q=>{q.fillStyle='rgba(16,6,16,.80)';q.fillRect(-160,520,1400,960)},{z:44,blend:'source-over',a:0});g.add(p.dim);
 p.hot=mkP(true,1.9);p.hx=cx(HOT[1]);p.hy=ROW[HOT[0]]-HT*.46;p.hg=S.group({x:p.hx,y:p.hy,z:60});
 p.fire=light([-190,-230,190,230],q=>{q.fillStyle=rad(q,0,30,190,[[0,'rgba(255,150,70,.95)'],[.35,'rgba(255,70,30,.45)'],[1,'rgba(255,40,20,0)']]);q.fillRect(-190,-230,380,460)},{z:-10,a:0});p.hg.add(p.fire,p.hot);g.add(p.hg);
 // tweezers from the corner
 p.tw=free([-60,-30,760,120],c=>{const cut=(q,k,o2={})=>lit.cut(c,q,{color:k,lift:9,rim:1.8,...o2});cut('M0 26 C120 40 320 92 760 116 L760 66 C340 50 130 20 4 10Z','#46566e',{to:'#121c2e'});cut('M0 -2 C130 -14 330 -34 760 0 L760 52 C340 20 130 12 4 8Z','#62748e',{to:'#1a2740'});for(let k=0;k<13;k++)lit.line(c,[[300+k*13,-18+k*.9],[304+k*13,18+k*1.4]],{color:'#0c1524',w:3,a:.6})},{px:0,py:6,z:66,lift:24});
 g.p=p;return g};
const tb2=B.b2.t0,Bn=rackSet({order:4});Bn.show(tb2-.2);
{const p=Bn.p,t20=at('b2','twenty'),tm=at('b2','removed'),tc=at('b2','closing'),to=at('b2','Only'),t1=at('b2','one'),ti=at('b2','inflamed');if(p.n!==20||p.cells.length!==20||p.cells.filter(q=>q.hot).length!==1)throw Error('pulps '+p.n);
 p.cells.forEach((q,i)=>{const t=tb2-.02+(1-Math.hypot(q.x-540,q.y-985)/600)*.42;q.n.from(t,{y:'-=90',a:0},.36,'back');q.n.to(t20-.05+(q.c+q.r*2)*.028,{s:1.09},.1,'out').to(t20+.05+(q.c+q.r*2)*.028,{s:1},.22,'back');if(i%2===0)S.sfx(t20-.03+(q.c+q.r*2)*.028,'tick',.35);q.n.to(tm+q.c*.02,{y:'-=26'},.24,'out').to(tm+.34+q.c*.02,{y:'+=26'},.36,'soft')});
 p.walls.set(-1,{m:0}).to(tc-1.25,{m:1},1.45,'io').to(to,{m:.72},.45,'io');
 p.glass.k.x=[{t:-1e9,d:0,a:-60,b:-60,e:E.lin}];p.glass.to(at('b2','examined')-.1,{x:760},.9,'io').to(at('b2','examined')+.85,{x:-60},0);S.sfx(tc-.1,'slide',.4);
 p.dim.to(to-.02,{a:1},.4,'io');const h=p.cells.find(q=>q.hot);h.n.hide(t1-.06);p.hot.set(-1,{});p.hg.to(t1-.05,{x:372,y:968,s:1.92},.62,'soft');p.fire.to(ti-.1,{a:.9},.35,'out');pulse(p.fire,.4,'a',t=>beat(t*1.5));S.sfx(t1,'whoosh',.6);S.sfx(ti,'pop',.8);
 p.tw.k.x=[{t:-1e9,d:0,a:3,b:3,e:E.lin}];p.tw.k.y=[{t:-1e9,d:0,a:-136,b:-136,e:E.lin}];p.tw.k.sx=[{t:-1e9,d:0,a:-1,b:-1,e:E.lin}];p.tw.k.s=[{t:-1e9,d:0,a:.56,b:.56,e:E.lin}];p.tw.k.rot=[{t:-1e9,d:0,a:-13,b:-13,e:E.lin}];p.tw.k.z=[{t:-1e9,d:0,a:8,b:8,e:E.lin}];p.hg.add(p.tw);p.tw.from(t1-.42,{x:-520,y:-250},.36,'soft');p.hot.show(t1-.08);p.hg.show(t1-.42);S.sfx(t1-.08,'tick',.6);
 // the count, on a specimen tag
 p.tag=free([-250,-170,250,190],c=>{const T=svg('M-206 -150 L226 -150 C238 -150 244 -144 244 -132 L244 164 C244 176 238 182 226 182 L-206 182 L-246 142 L-246 -110Z');lit.cut(c,T,{color:'#fff3d6',to:'#e6cd98',lift:0,rim:2});M.lines(c,G.offset(T,-12).map(v=>[...v,v[0]]),{color:'#b4483c',w:3,a:.8});M.hole(c,G.ellipse(-206,16,15,15,24),{color:'#3a1a12',depth:5,rough:0});M.cut(c,G.add(G.ellipse(-206,16,24,24,30),G.ellipse(-206,16,15,15,30)),{color:'gold',lift:4})},{x:760,y:930,z:62,lift:30,sh:.9});p.str=S.dyn((c,t)=>{const x0=p.tag.get('x',t)-206;c.lineCap='round';for(const[w,k,d]of[[7,'rgba(20,4,6,.5)',5],[5,'#c8a05a',0],[1.8,'#fff0c4',-1]]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(x0,946+d);c.bezierCurveTo(x0-60,1010+d,430,900+d,386,832+d);c.stroke()}},{z:61});p.str.show(t1+.5);Bn.add(p.str,p.tag);
 p.num=S.text('1 of 20',{x:782,y:918,size:128,weight:800,color:'#c8281f',to:'#8c1017',lift:6,thick:3,z:64});p.nl=S.text('inflamed',{x:782,y:1034,size:58,weight:800,color:'#3a1a12',lift:0,thick:0,z:64});Bn.add(p.num,p.nl);
 for(const n of[p.tag,p.num,p.nl])n.from(t1+.12,{x:'+=620'},.5,'soft');p.nl.from(ti-.05,{a:0},.2,'out');Bn.px=540;Bn.py=960;Bn.to(tb2-.1,{s:1.1},0).to(tb2-.09,{s:1},1.7,'soft');Bn.exit(B.b3.t0-.36,{y:960},.44,'in');S.sfx(B.b3.t0-.3,'slide',.8)}

// ================================================================== D  looking down the canal while it closes
const tunnel=(o={})=>{const g=S.group({order:o.order??0,x:540,y:985}),p={rings:[]},Q=.86;
 const RR=[404,352,303,257,214,174,138,105,77,53,31],shape=(r,i,k=1)=>{const n=150,q=[],w=.05+i*.006;for(let j=0;j<n;j++){const a=j/n*TAU,m=1+w*Math.sin(2*a+.6+i*.10)+w*.8*Math.sin(3*a+1.9-i*.16)+w*.4*Math.sin(5*a+i*.35);q.push([Math.cos(a)*r*m*k,Math.sin(a)*r*Q*m*k])}return q};
 const RC=['#ffdf98','#fbcd78','#f3ba58','#e9a640','#db8f2e','#c87a24','#b2651c','#8f4712','#6a2c0c','#451808'];
 // living pulp, cut across: vessels, nerve bundles, cells
 const pul=shape(438,0);
 p.pulp=S.paper([pul],{color:'#e2584f',to:'#a92a2e',lift:0,rim:0,plies:0,grainy:false,z:-760,paint:c=>{const r=rng(5);c.fillStyle=rad(c,-60,-70,430,[[0,'rgba(255,150,120,.55)'],[.5,'rgba(230,80,70,.1)'],[1,'rgba(90,10,24,.55)']]);c.fillRect(-500,-460,1000,920);
   for(let k=0;k<11;k++){const l=shape(60+k*36,k);M.lines(c,[[...l,l[0]]],{color:k%2?'#8c1f2a':'#ff9f8a',w:2,a:.26})}
   for(let i=0;i<760;i++){const a=r()*TAU,d=Math.sqrt(r())*392,x=Math.cos(a)*d,y=Math.sin(a)*d*Q,t=a+1.57+(r()-.5),l=5+r()*8;c.save();c.translate(x,y);c.rotate(t);c.fillStyle=r()>.45?'rgba(120,20,44,.62)':'rgba(255,196,176,.5)';c.beginPath();c.ellipse(0,0,l,2+r()*1.6,0,0,7);c.fill();c.restore()}
   const ves=(x,y,R,cl,s)=>{M.cut(c,G.blob(x,y,R*1.28,R*1.2,{seed:s,amp:.07}),{color:mix(cl,'#ffd0b8',.35),to:cl,lift:7});M.hole(c,G.blob(x,y,R*.86,R*.8,{seed:s+3,amp:.1}),{color:'#7d1420',to:'#4a0914',depth:R*.3,rough:.4,paint:q=>{for(let k=0;k<R*1.5;k++){const a=r()*TAU,d=Math.sqrt(r())*R*.72,X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;M.cut(q,G.ellipse(X,Y,R*.13,R*.10,12),{color:'#f0665c',to:'#b8262c',lift:2,rim:.5,rough:0,tex:0})}}})};
   ves(-92,-38,66,'#c9383a',2);ves(74,62,52,'#a83a55',7);ves(58,-112,34,'#d24a44',9);ves(-120,116,30,'#b0405c',12);ves(196,-22,24,'#d24a44',14);ves(-230,30,22,'#c9383a',17);ves(-20,210,20,'#b0405c',19);ves(-60,-222,19,'#c9383a',23);
   for(const[x,y,R]of[[-6,-24,24],[4,138,26],[150,-90,20],[-172,-92,18],[166,120,18],[-190,150,14]]){M.cut(c,G.ellipse(x,y,R,R*.9),{color:'#f0cf86',to:'#d8a24c',lift:5});for(let k=0;k<9;k++){const a=k/9*TAU;M.hole(c,G.ellipse(x+Math.cos(a)*R*.55,y+Math.sin(a)*R*.5,R*.15,R*.14,10),{color:'#8c5a20',depth:2,rough:0})}}
  }});g.add(p.pulp);
 // odontoblasts: one row of tall cells that backs away as the wall grows
 const N=112,band=[shape(436,0),shape(386,0).reverse()];
 p.odo=S.paper([band[0],shape(388,0)],{color:'#f7a596',to:'#d9655c',lift:9,thick:2,plies:0,grainy:false,z:-740,sh:.6,paint:c=>{for(let k=0;k<N;k++){const a=k/N*TAU,ca=Math.cos(a),sa=Math.sin(a)*Q;M.lines(c,[[[ca*378,sa*378],[ca*440,sa*440]]],{color:'#8a1f2c',w:2.2,a:.6});const b=a+TAU/N/2;M.cut(c,G.ellipse(Math.cos(b)*412,Math.sin(b)*Q*412,7,6,12),{color:'#8c2a52',to:'#5d1838',lift:2,rough:0,tex:0,rim:.5})}}});g.add(p.odo);
 p.heat=light([-90,-90,90,90],q=>{q.fillStyle=rad(q,0,0,84,[[0,'rgba(255,72,30,.85)'],[.35,'rgba(246,38,18,.7)'],[.7,'rgba(220,20,16,.4)'],[1,'rgba(200,10,10,0)']]);q.fillRect(-90,-90,180,180)},{z:-735,a:0,blend:'source-over',res:.8});g.add(p.heat);
 // new dentin, ring by ring; the newest lies deepest
 for(let i=RR.length-1;i>=1;i--){const out=shape(RR[i-1]+44,i-1),hole=shape(RR[i],i),n=S.paper([out,hole],{color:RC[i-1],to:mix(RC[i-1],'#6a2f0e',.3),lift:16,thick:4,tex:.36,rough:.9,plies:0,grainy:false,z:-60*i,sh:.8,seed:60+i,paint:c=>{const r=rng(i*5);
   for(let k=1;k<5;k++){const l=shape(lerp(RR[i],RR[i-1],k/5),i-k/5);M.lines(c,[[...l,l[0]]],{color:k%2?'#7c4316':'#fff0c8',w:k===2?2:1.2,a:.34})}
   const T=[];for(let k=0;k<200;k++){if(r()<.25)continue;const a=(k+r()*.5)/200*TAU,m0=RR[i]*(1.0),m1=lerp(RR[i],RR[i-1]+16,.4+r()*.6),w=(r()-.5)*.03;T.push([[Math.cos(a)*m0,Math.sin(a)*m0*Q],[Math.cos(a+w)*(m0+m1)/2,Math.sin(a+w)*(m0+m1)/2*Q],[Math.cos(a+w*.4)*m1,Math.sin(a+w*.4)*m1*Q]])}M.lines(c,T,{color:'#6b3510',w:1.4,a:.4});M.lines(c,T.map(l=>l.map(([x,y])=>[x+1.3,y+1.6])),{color:'#fff3d2',w:1,a:.32});
   if(i>4){c.save();c.globalCompositeOperation='source-atop';for(const[w,al]of[[56,.12],[26,.22]]){trace(c,[hole]);c.lineWidth=w;c.strokeStyle=`rgba(255,84,36,${al*(i-4)/8})`;c.stroke()}c.restore()}}});p.rings[i]=n;g.add(warm(n))}
 // the wall that was there from the start, then cement, ligament and bone at the corners
 const wall=(rx,ry)=>[[-700,-560],[700,-560],[700,560],[-700,560]];
 p.wall=S.paper([wall(),shape(RR[0],0)],{color:'#ffe9b8',to:'#dcae62',lift:20,thick:7,tex:.4,rough:1,plies:0,grainy:false,z:0,sh:.85,paint:c=>{const r=rng(3);for(let k=1;k<9;k++){const l=shape(RR[0]+k*27,0);M.lines(c,[[...l,l[0]]],{color:k%2?'#96601f':'#ffffff',w:k%4?1.4:2.6,a:.3})}
   const T=[];for(let k=0;k<330;k++){const a=(k+r()*.4)/330*TAU,m0=RR[0]*1.01,m1=RR[0]+150+r()*110,w=(r()-.5)*.02+.03*Math.sin(a*3);T.push([0,.3,.6,1].map(u=>{const d=lerp(m0,m1,u),b=a+w*Math.sin(u*Math.PI);return[Math.cos(b)*d,Math.sin(b)*d*Q]}))}M.lines(c,T,{color:'#8a5418',w:1.5,a:.34,taper:.5});M.lines(c,T.map(l=>l.map(([x,y])=>[x+1.4,y+1.7])),{color:'#fffaf0',w:1.2,a:.5,taper:.5})}});warm(p.wall);g.add(p.wall);
 const root=(k,i)=>{const q=[];for(let j=0;j<180;j++){const a=j/180*TAU;q.push([Math.cos(a)*640*k*(1+.02*Math.sin(3*a+i)),Math.sin(a)*496*k*(1+.02*Math.sin(2*a+i))])}return q};
 p.cem=S.paper([wall(),root(.965,1)],{color:'#c99652',to:'#8e5f2c',lift:16,thick:5,z:22,rough:1.4,plies:0,grainy:false,sh:.8,paint:c=>{for(let k=1;k<7;k++){const l=root(.965+k*.012,1);M.lines(c,[[...l,l[0]]],{color:k%2?'#4e2c10':'#f6d79c',w:1.6,a:.4})}}});g.add(p.cem);
 p.pdl=S.paper([wall(),root(1.045,2)],{color:'#5a2a22',to:'#30130f',lift:14,thick:4,z:36,rough:1.4,plies:0,grainy:false,sh:.8,paint:c=>{const r=rng(8),F=[];for(let k=0;k<240;k++){const a=k/240*TAU,b=a+(r()-.5)*.05;F.push([[Math.cos(a)*640*1.03,Math.sin(a)*496*1.03],[Math.cos(b)*640*1.13,Math.sin(b)*496*1.13]])}M.lines(c,F,{color:'#e09a80',w:3,a:.5})}});g.add(p.pdl);
 const bs=[[[-760,-620],[760,-620],[760,620],[-760,620]],root(1.10,3)];
 p.bone=S.paper(bs,{color:'#8c6236',to:'#4c2f17',lift:26,thick:9,z:66,rough:1.8,plies:0,grainy:false,sh:.85,paint:c=>{M.trabecle(c,bs,{seed:21,pitch:64,open:.86,strut:.24,mid:'#5a3a1e',mid2:'#3a2210',deep:'#241208',keep:([x,y])=>(x/690)**2+(y/540)**2>1.12});const l=root(1.115,3);M.lines(c,[[...l,l[0]]],{color:'#f3cf90',w:5,a:.55})}});g.add(p.bone);
 p.glow=light([-420,-380,420,380],q=>{q.fillStyle=rad(q,0,0,360,[[0,'rgba(255,120,80,.95)'],[.075,'rgba(255,72,44,.75)'],[.16,'rgba(255,50,24,.34)'],[.42,'rgba(230,50,20,.12)'],[1,'rgba(200,30,20,0)']]);q.fillRect(-420,-380,840,760)},{z:-300,a:0});g.add(p.glow);
 p.R=RR;g.p=p;return g};
const tb3=B.b3.t0,Dn=tunnel({order:3});Dn.show(tb3-.4);
{const p=Dn.p,ta=at('b3','add'),ts=at('b3','shut')+.12,n=p.R.length-1;pulse(p.pulp,.018);pulse(p.odo,.012);
 for(let i=1;i<=n;i++){const t=ta+(ts-ta)*((i-1)/(n-1))**.9-.1;p.rings[i].from(t,{s:p.R[i-1]/p.R[i]*1.02,rot:i%2?9:-9},.42,'soft');if(i%2||i===n)S.sfx(t+.12,i===n?'thud':'tick',.4+.03*i);
  p.odo.to(t,{s:p.R[i]/p.R[0]},.42,'soft')}
 p.glow.to(ta,{a:.55},ts-ta,'io');pulse(p.glow,.4,'a');
 p.heat.to(ts-.75,{a:.9},.7,'io');pulse(p.heat,.12,'s');
 const tj=at('b3','trauma'),tl=at('b3','living');Dn.to(tj,{x:'+=30',y:'+=18',rot:1.8},.06,'out').to(tj+.06,{x:'-=48',y:'-=28',rot:-1.4},.09,'io').to(tj+.15,{x:'+=26',y:'+=14',rot:.6},.1,'io').to(tj+.25,{x:'-=8',y:'-=4',rot:0},.2,'io');S.sfx(tj,'thud',1);
 p.hit=free([-330,-330,330,330],c=>{for(const[R,r,n,k,k2,a]of[[320,150,13,'#c8281f','#8c1017',0],[250,112,13,'#ff9a35','#e2561f',.2],[176,76,11,'#fff1c4','#ffcf62',.1]]){const q=star(0,0,R,r,n,a)[0].map(([x,y],i)=>[x*(1+.14*Math.sin(i*5.3)),y*(1+.14*Math.cos(i*3.7))]);lit.cut(c,[q],{color:k,to:k2,lift:R>300?0:8,rim:1.8})}},{px:0,py:0,x:-390,y:-300,z:84,lift:34});Dn.add(p.hit);p.hit.from(tj-.03,{s:.1,rot:-40},.14,'back');p.hit.exit(tj+.42,{s:.1,rot:30},.24,'in');
 p.pulp.to(tl,{s:1.05},.12,'out').to(tl+.12,{s:1},.4,'back');S.sfx(tl,'thud',.4);
 Dn.px=0;Dn.py=0;Dn.hide(tThat+.33);S.cam.to(tl,{z:70},tThat-tl,'sine').to(tThat+.33,{z:0},0);
 coreWipe(tThat,[540,985],[552,820,.25])}

// ================================================================== F  waiting: twenty rings of stars, a hundred lanterns
const nightSet=(o={})=>{const g=S.group({order:o.order??0}),p={},HY=950,CX=540,R0=206,DR=21,N=20;
 // sky: twenty nested sheets, dusk at the middle, night at the edge
 p.sky=S.paper(G.rect(-160,520,1400,1000),{color:'#0d1736',to:'#16275a',lift:0,rim:0,plies:0,grainy:false,rich:false,z:-900,paint:c=>{const col=u=>u<.35?mix('#d9822f','#a34a33',u/.35):u<.62?mix('#a34a33','#4d2d58',(u-.35)/.27):mix('#4d2d58','#15234d',(u-.62)/.38),n1=noise1(4),n2=noise1(9);
   for(let i=N;i>=0;i--){const R=R0+i*DR+(i===N?26:0),q=[];for(let k=0;k<=120;k++){const a=Math.PI+k/120*Math.PI;q.push([CX+Math.cos(a)*(R+n1(k/9+i*3)*3.2),HY+Math.sin(a)*(R+n2(k/9+i*2)*3.2)])}q.push([CX+R,1500],[CX-R,1500]);M.cut(c,[q],{color:col(i/N),to:mix(col(i/N),'#0a1230',.34),lift:9,rim:1.1,rough:.5,tex:.45,sh:.6})}
   c.save();c.filter='blur(30px)';c.fillStyle='rgba(255,190,96,.55)';c.beginPath();c.ellipse(CX,HY+30,300,90,0,0,7);c.fill();c.restore()}});g.add(p.sky);
 // stars: points on the rings that draw out into trails, one ring a year
 const r=rng(31),ST=[];for(let i=1;i<=N;i++){const R=R0+i*DR-DR*.5,n=5+Math.round(i*.55),q=[];for(let k=0;k<n;k++)q.push([(k+.15+r()*.7)/n*Math.PI,(.55+r()*.75)*Math.PI/n*.86,r()]);ST.push([R,q])}
 p.trail=S.dyn((c,t)=>{const u=p.trail.get('m',t);c.lineCap='round';ST.forEach(([R,q],i)=>{const k=clamp(u*N-i),w=1.8+i*.05;for(const[a,l,b]of q){const e=Math.PI+a,L=l*E.out(k),tw=.55+.45*Math.sin(t*2.2+b*20);c.lineWidth=w+1.6*k;c.strokeStyle=k>0?`rgba(8,10,30,.45)`:'rgba(0,0,0,0)';c.beginPath();c.arc(CX+1.5,HY+3,R,e-L,e+.004);c.stroke();c.strokeStyle=b>.7?`rgba(255,246,222,${lerp(.75*tw,1,k)})`:`rgba(255,212,122,${lerp(.6*tw,.95,k)})`;c.beginPath();c.arc(CX,HY,R,e-L-.002,e+.002);c.stroke()}})},{z:-860});g.add(p.trail);
 // the number rises behind the hill
 p.num=S.text('84%',{size:300,weight:800,x:CX,y:HY-116,color:'#fff6dc',to:'#f7c768',lift:24,thick:6,z:-500,res:1.2});p.numG=S.group({});p.numG.add(p.num);g.add(p.numG);
 // hills
 const hill=(y,amp,sd,col,to,z,extra,waves=1.6)=>{const f=noise1(sd),Y=x=>y+amp*(Math.sin((x+160)/1400*waves*TAU+sd)*.6+f((x+160)/330+sd)*.7),q=[];for(let x=-180;x<=1260;x+=12)q.push([x,Y(x)]);const s=[[...q,[1260,1560],[-180,1560]]];const n=S.paper(s,{color:col,to,lift:20,thick:6,z,rough:1.6,plies:0,rich:false,sh:.8,paint:c=>{for(let k=1;k<6;k++){const l=q.map(([x,yy])=>[x,yy+k*26+k*k*3+7*Math.sin(x/90+k*2)]);M.cut(c,[[...l,[1260,1560],[-180,1560]]],{color:mix(col,k%2?'#3f62b0':'#0b1433',.1+k*.03),to:mix(to,'#070d24',.3),lift:6,rim:.9,rough:1.2,tex:.5})}extra&&extra(c,Y)}});n.Y=Y;g.add(n);return n};
 p.h1=hill(HY-6,14,3,'#22336c','#121d47',-420,null);
 // somebody waiting on the ridge
 p.wait=free([-130,-170,130,40],c=>{const k='#0d1433',cut=(q,o={})=>lit.cut(c,q,{color:k,to:'#070b1f',lift:3,rim:1.3,...o});
   for(const x of[-88,84])cut(G.rrect(x-5,-40,11,72,3));cut('M-64 34 L-62 2 L-22 2 L-24 34 L-38 34 L-40 12 L-48 12 L-50 34Z');cut('M18 34 L20 2 L64 2 L62 34 L48 34 L46 12 L38 12 L36 34Z');
   cut('M-76 4 C-84 -46 -78 -84 -52 -92 C-46 -96 -36 -96 -30 -92 C-6 -84 -2 -46 -8 4Z');cut(G.ellipse(-41,-116,20,23));cut('M-64 -112 C-68 -150 -14 -150 -18 -112 C-20 -96 -60 -96 -64 -112Z',{color:'#111a3f'});
   cut('M8 4 C2 -40 6 -74 30 -82 C36 -86 48 -86 54 -82 C78 -74 80 -40 74 4Z');cut(G.ellipse(42,-104,18,21));cut('M20 -104 C16 -138 68 -138 64 -102 C64 -86 70 -72 62 -62 C52 -56 32 -56 24 -62 C14 -72 20 -88 20 -104Z',{color:'#111a3f'});
   for(const y of[-52,-30])cut(G.rrect(-104,y,208,13,4),{lift:4});cut(G.rrect(-110,-4,220,14,5),{lift:5})},{x:150,y:0,z:-400,lift:8,s:.98});p.wait.k.y=[{t:-1e9,d:0,a:p.h1.Y(150)-28,b:p.h1.Y(150)-28,e:E.lin}];g.add(p.wait);
 // lanterns: small incisors, crown down, on strings; exactly 100
 const LT=svg(T_OUT).map(q=>q.map(([x,y])=>[x*.24,y<0?y*.115:y*.24])),LW=[mixP(hWin,hOld,.3).map(([x,y])=>[x*.24,y<0?y*.10:y*.235])];
 const lamp=on=>{const w=140,h=250,cv=createCanvas(w*1.6*LO+2,h*1.6*LO+2),c=cv.getContext('2d');c.scale(1.6*LO,1.6*LO);c.translate(70,96);c.strokeStyle=on?'#e8b468':'#5b6da6';c.lineWidth=3;c.beginPath();c.moveTo(0,-96);c.lineTo(1,-74);c.stroke();
   M.cut(c,LT,on?{color:'#ffdc70',to:'#f39a22',lift:4,rim:1.4,sh:.4}:{color:'#4d60a0',to:'#26356c',lift:4,rim:1.4,sh:.4});M.hole(c,LW,on?{color:'#c9701f',to:'#8f3c12',depth:5,rough:0}:{color:'#141d44',to:'#0a102b',depth:5,rough:0});
   c.lineCap='round';c.strokeStyle=on?'#ff4336':'#05081a';c.lineWidth=on?8:6;c.beginPath();c.moveTo(1,-62);c.lineTo(1,48);c.stroke();if(on){c.strokeStyle='#ffd9bc';c.lineWidth=2.4;c.beginPath();c.moveTo(-.6,-58);c.lineTo(-.6,42);c.stroke()}
   return{cv,w,h}},spr=[null,null],glowCv=(()=>{const cv=createCanvas(128,128),c=cv.getContext('2d');c.fillStyle=rad(c,64,64,64,[[0,'rgba(255,170,64,.62)'],[.35,'rgba(255,128,44,.2)'],[1,'rgba(255,110,40,0)']]);c.fillRect(0,0,128,128);return cv})();
 const rows=[[20,960,12,.205,-300],[20,1010,13,.212,-300],[20,1061,14,.22,-300],[15,1119,15,.30,-120],[15,1188,16,.31,-120],[10,1252,15,.385,20]],ALL=[];let id=0;
 rows.forEach(([n,y,sag,sc,z],ri)=>{const x0=ri<3?52:ri<5?54:66,x1=1080-x0,pt=u=>[lerp(x0-60,x1+60,u),y-sag+sag*4*u*(1-u)*.9+(ri%2?4:-3)*Math.sin(u*5)];const L=[];for(let k=0;k<n;k++){const u=(lerp(x0,x1,(k+.5)/n)-(x0-60))/(x1-x0+120),[x,yy]=pt(u);const q={x,y:yy,sc,id:id++,ph:r()*6};L.push(q);ALL.push(q)}
  g.add(S.dyn((c,t)=>{if(!spr[0]){spr[0]=lamp(false);spr[1]=lamp(true)}const lw=ri<3?1.8:ri<5?2.4:3.4,wire=(w,s)=>{c.lineWidth=w;c.strokeStyle=s;c.beginPath();for(let k=0;k<=30;k++){const[x,yy]=pt(k/30);k?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke()};wire(lw+1,'rgba(4,7,24,.9)');wire(lw*.45,'rgba(230,184,116,.6)');
   for(const q of L){const on=p.lit(q.id,t),rot=Math.sin(t*1.25+q.ph)*.05+Math.sin(t*.7+q.ph*2)*.03;if(on>0){c.globalCompositeOperation='screen';c.globalAlpha=on*(.7+.3*beat(t+q.ph*.05));const R=q.sc*190;c.drawImage(glowCv,q.x-R,q.y+q.sc*128-R,2*R,2*R);c.globalCompositeOperation='source-over';c.globalAlpha=1}
    c.save();c.translate(q.x,q.y);c.rotate(rot);c.scale(q.sc,q.sc);if(on<1)c.drawImage(spr[0].cv,-70,0,spr[0].w,spr[0].h);if(on>0){c.globalAlpha=on;c.drawImage(spr[1].cv,-70,0,spr[1].w,spr[1].h)}c.restore()}},{z}));
  if(ri===2)p.h2=hill(1121,8,8,'#1b2a5e','#0e1840',-200,null,1.2);if(ri===4)p.h3=hill(1268,8,14,'#141f4a','#0a1232',-40,null,1.1)});
 p.n=ALL.length;
 // which sixteen go out: spread over all rows
 const q=[...Array(100).keys()],rr=rng(77);for(let k=99;k>0;k--){const j=Math.floor(rr()*(k+1));[q[k],q[j]]=[q[j],q[k]]}const near=q.filter(k=>k>=90).slice(0,2),mid=q.filter(k=>k>=60&&k<90).slice(0,5),far=q.filter(k=>k<60).slice(0,9);p.out=[...far,...mid,...near];
 p.lit=(k,t)=>{const a=clamp((t-p.t0-(ALL[k].x/1080)*.55-(1-ALL[k].y/1400)*.5)/.25),j=p.out.indexOf(k);return j<0?a:a*(1-clamp((t-p.t1-j*.035)/.22))};
 // posts and grass, close and dark
 p.post=free([-90,560,1180,1560],c=>{for(const[x,w,m]of[[-34,66,1],[1050,70,-1]]){lit.cut(c,[[[x,560],[x+w,560],[x+w+6,1560],[x-6,1560]]],{color:'#121630',to:'#070a1a',lift:8,rim:1.2});for(let k=0;k<16;k++)lit.line(c,[[x+8+k*3.6,580],[x+6+k*3.9+3*Math.sin(k),1000],[x+4+k*4.1,1540]],{color:k%2?'#04060f':'#2b335c',w:1.4,a:.5})}
   const rg=rng(6);for(let k=0;k<170;k++){const x=-60+rg()*1200,h=30+rg()*rg()*80,b=(rg()-.5)*34,w=3+rg()*4;lit.cut(c,[[[x-w,1470],[x+b*.4,1420-h*.5],[x+b,1404-h],[x+b*.5+w,1420-h*.45],[x+w,1470]]],{color:'#0b1230',to:'#070b1e',lift:2,rim:.7,rough:0})}},{z:70,lift:18});g.add(p.post);
 g.p=p;return g};
const tb4=B.b4.t0,Fn=nightSet({order:5});Fn.show(tb4-.3);Fn.p.t0=at('b4','wait')-.55;Fn.p.t1=at('b4','twenty')+.05;Fn.from(tb4-.34,{y:-960},.5,'soft');S.sfx(tb4-.32,'slide',.8);S.sfx(Fn.p.t0,'whoosh',.5);S.sfx(Fn.p.t1+.1,'whoosh',.35);Fn.hide(B.b5.t0+.3);Fn.px=540;Fn.py=1100;Fn.to(tb4-.34,{s:1.09},0).to(tb4-.3,{s:1},at('b4','cohort')-tb4,'io');
{const p=Fn.p,t8=at('b4','84%');p.numG.from(t8-.35,{y:330},.85,'soft');S.sfx(t8-.3,'whoosh',.6);p.trail.set(-1,{m:0}).to(at('b4','survived')-.1,{m:1},at('b4','years')+.1-at('b4','survived'),'sine');
 p.est=S.tag('estimated, at 20 years',{x:540,y:664,z:-380,size:40,color:'night',lift:12});Fn.add(p.est);p.est.from(at('b4','estimated'),{y:'-=130'},.5,'soft');
 if(p.n!==100||p.out.length!==16)throw Error('lanterns '+p.n+' '+p.out.length)}

// ================================================================== G  the pulp tester: ten teeth fanned out as a gauge, the probe is its hand
const gauge=(o={})=>{const g=S.group({order:o.order??0}),p={teeth:[]},PX=540,PY=1322,RI=322,SC=.228;
 p.bg=S.paper(G.rect(-160,520,1400,1000),{color:'#173a4a',to:'#0b1b2c',lift:0,rim:0,plies:0,grainy:false,rich:false,z:-900,paint:c=>{c.fillStyle=rad(c,PX,PY-260,760,[[0,'rgba(120,200,190,.30)'],[.6,'rgba(40,110,120,.10)'],[1,'rgba(4,10,24,.5)']]);c.fillRect(-160,520,1400,1000);
   for(let i=0;i<40;i++){const a=i/40*Math.PI;M.cut(c,[[[PX+Math.cos(a+.012)*330,PY-Math.sin(a+.012)*330],[PX+Math.cos(a+.034)*1100,PY-Math.sin(a+.034)*1100],[PX+Math.cos(a-.034)*1100,PY-Math.sin(a-.034)*1100],[PX+Math.cos(a-.012)*330,PY-Math.sin(a-.012)*330]]],{color:i%2?'#1e4a5a':'#1a4050',to:'#0e2536',lift:5,rim:.7,rough:.6,tex:.4})}}});g.add(p.bg);
 // plate: stepped half rings, engraved
 const half=(R,n=140)=>{const q=[];for(let k=0;k<=n;k++){const a=Math.PI*(1+k/n);q.push([PX+Math.cos(a)*R,PY+Math.sin(a)*R])}return[[...q,[PX+R,1560],[PX-R,1560]]]};
 p.plate=S.paper(half(668),{color:'#26596a',to:'#123143',lift:26,thick:8,z:-420,rough:.7,plies:0,rich:false,sh:.8,paint:c=>{[[640,'#1c4757'],[616,'#2f6a7a'],[604,'#143747']].forEach(([R,k])=>M.cut(c,half(R),{color:k,to:mix(k,'#081626',.45),lift:8,rim:1.2,rough:.5}));
   for(let k=0;k<=100;k++){const a=Math.PI*(1+k/100),R=k%10?622:612;M.lines(c,[[[PX+Math.cos(a)*R,PY+Math.sin(a)*R],[PX+Math.cos(a)*636,PY+Math.sin(a)*636]]],{color:'#e9c777',w:k%10?1.8:4,a:.8})}
   for(let i=0;i<=10;i++){const a=Math.PI*(1+i/10);M.lines(c,[[[PX+Math.cos(a)*330,PY+Math.sin(a)*330],[PX+Math.cos(a)*600,PY+Math.sin(a)*600]]],{color:'#0a1c2b',w:3,a:.6,emboss:.18})}}});g.add(p.plate);
 // teeth: roots out, crowns toward the hand
 const bx=[[[-250,-730],[250,-730],[250,590],[-250,590]]],mk=paint=>S.paper(svg(T_OUT),{lift:12,thick:4,rough:.8,plies:0,rich:false,res:.42,px:0,py:0,color:'#40566f',to:'#22344c',paint}),
  A=[mk(c=>{const k=['#3e6474','#1c3b4c'];M.cut(c,T_OUT,{color:k[0],to:k[1],lift:0,rim:1.4});M.plies(c,T_OUT,{n:2,step:22,color:'#3a5f70',to:'#4a7384',lift:7})}),mk(c=>heroPaint(c,{open:false})),mk(c=>heroPaint(c,{open:true,fat:2.3,core:'#ff3a30'}))];A.forEach(n=>{g.add(n);n.hide(-1)});
 for(let i=0;i<10;i++){const a=171-18*i,q=S.group({x:PX,y:PY,rot:90-a}),T=S.group({x:0,y:-(RI+558*SC),s:SC});const u=share(S.paper(svg(T_OUT),{lift:12,px:0,py:0}),A[0]);T.add(u);const e={g:q,T,u,a};e.y=share(S.paper(svg(T_OUT),{lift:14,px:0,py:0}),A[1]);T.add(e.y);if(i<4){e.o=share(S.paper(svg(T_OUT),{lift:14,px:0,py:0}),A[2]);T.add(e.o)}q.add(T);T.k.z=[{t:-1e9,d:0,a:-160,b:-160,e:E.lin}];g.add(q);p.teeth.push(e)}
 // face of the dial: cream enamel, brass rim, scale of a hundred
 p.dial=S.paper(half(304),{color:'#e2b048',to:'#94631e',lift:22,thick:8,z:-60,rough:.5,plies:0,rich:false,sh:.8,paint:c=>{M.foil(c,PX-300,PY-300,600,520,{angle:-32,a:.55});M.hole(c,half(282),{color:'#12303f',to:'#081a28',depth:12,rough:.4,sh:.7,lip:'rgba(255,240,200,.7)'});
   for(let k=0;k<=100;k++){const a=Math.PI*(1+k/100),R=k%10?262:246;M.lines(c,[[[PX+Math.cos(a)*R,PY+Math.sin(a)*R],[PX+Math.cos(a)*274,PY+Math.sin(a)*274]]],{color:'#f0d79a',w:k%10?1.6:4,a:.85})}
   for(const R of[236,120,112])M.lines(c,[half(R)[0].slice(0,141)],{color:'#7fb0b4',w:1.6,a:.4})}});g.add(p.dial);
 // gold wedge: exactly 40 of 100
 p.wedge=S.dyn(c=>{const m=p.wedge.get('m',0+p._t);if(m<=0)return;const a=Math.PI*(1+m);c.save();c.shadowColor='rgba(60,24,4,.55)';c.shadowBlur=12;c.shadowOffsetX=3;c.shadowOffsetY=6;const q=c.createLinearGradient(-240,-200,0,0);q.addColorStop(0,'#ffd968');q.addColorStop(1,'#e59a1f');c.fillStyle=q;c.beginPath();c.moveTo(0,0);c.arc(0,0,236,Math.PI,a);c.closePath();c.fill();c.shadowColor='transparent';c.clip();c.lineWidth=2;for(let k=0;k<=100;k+=2){const b=Math.PI*(1+k/100);if(b>a)break;c.strokeStyle='rgba(120,66,8,.28)';c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(b)*236,Math.sin(b)*236);c.stroke()}c.strokeStyle='rgba(255,250,220,.7)';c.lineWidth=4;c.beginPath();c.arc(0,0,234,Math.PI,a);c.stroke();c.restore()},{x:PX,y:PY,z:-50});{const d=p.wedge.draw;p.wedge.draw=(c,t,n)=>{p._t=t;d(c,t,n)}}g.add(p.wedge);
 // the probe: tip up, turning about the middle of the dial
 p.probeG=S.group({x:PX,y:PY,z:30});p.probe=free([-80,-330,90,330],c=>{const cut=(q,k,o={})=>lit.cut(c,q,{color:k,lift:7,rim:1.4,...o});
   cut('M-26 330 L-34 -60 C-34 -96 -22 -122 -14 -150 L14 -150 C22 -122 34 -96 34 -60 L26 330Z','#20364e',{cyl:'x',lift:10});for(let k=0;k<9;k++)cut(G.rrect(-37,-36+k*17,74,10,5),'#16283c',{cyl:'x',lift:3});cut(G.rrect(-38,-78,76,24,7),'gold',{cyl:'x',lift:5});
   cut('M-14 -146 L-9 -262 C-8 -284 8 -284 9 -262 L14 -146Z','steel',{cyl:'x',lift:6});cut(G.rrect(-17,-158,34,18,5),'gold',{cyl:'x',lift:4});cut('M-10 -262 C-13 -292 -6 -308 0 -311 C6 -308 13 -292 10 -262Z','#e9f3fb',{to:'#8fb6cf',lift:4});
   c.save();c.translate(1,190);c.rotate(-Math.PI/2);lit.txt(c,'EPT',-20,13,38,{color:'#f2d38a',w:800});c.restore()},{px:0,py:0,lift:26,sh:.7});p.probeG.add(p.probe);g.add(p.probeG);
 // sparks: they start, and fall short
 p.sparks=S.dyn((c,t)=>{for(const e of p.teeth.slice(0,4)){const u=(t-(e.ts??1e9))/.55;if(u<=0||u>=1)continue;c.save();c.rotate((90-e.a)*Math.PI/180);const L=70*Math.sin(Math.min(1,u*1.6)*Math.PI/2),al=(1-u)**1.2,q=rng(Math.floor(t*22)+e.a);c.lineCap=c.lineJoin='round';c.globalCompositeOperation='screen';const pts=[[0,-RI+6]];for(let k=1;k<=5;k++)pts.push([(q()-.5)*26,-RI-L*k/5]);for(const[w,a]of[[20,.18],[8,.45],[3,1]]){c.strokeStyle=`rgba(170,220,255,${a*al})`;c.lineWidth=w;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}c.restore()}},{x:PX,y:PY,z:40});g.add(p.sparks);
 p.PX=PX;p.PY=PY;g.p=p;return g};
const tb5=B.b5.t0,Gn=gauge({order:7});Gn.from(tb5-.4,{y:940},.5,'soft');S.sfx(tb5-.38,'slide',.8);Gn.hide(B.b6.t0+.2);
{const p=Gn.p,t4=at('b5','40%'),tr=at('b5','respond'),te=at('b5','EPT'),th=at('b5','healthy');
 p.teeth.forEach((e,i)=>{e.g.from(tb5-.36+i*.03,{rot:-90},.75+i*.03,'soft')});
 p.probeG.from(tb5+.1,{rot:-150},.7,'soft');p.probeG.set(-1,{rot:-90});
 const hits=[t4+.02,lerp(t4,te,.36),lerp(t4,te,.68),te];p.teeth.slice(0,4).forEach((e,i)=>{e.ts=hits[i]+.12;p.probeG.to(hits[i]-.22,{rot:90-e.a},.32,'soft');e.T.to(hits[i]+.08,{s:.25},.3,'back');S.sfx(hits[i]+.1,'tick',.6);e.o.show(th-.5+i*.09);S.sfx(th-.5+i*.09,'pop',.35)});
 p.teeth.slice(4).forEach((e,i)=>{e.y.to(t4+.1+i*.05,{a:0},.4,'io');e.T.to(t4+.1+i*.05,{s:.215},.5,'io')});
 p.probeG.to(at('b5','tests'),{rot:58},.42,'io').to(at('b5','mislead')-.05,{rot:-40},.34,'io').to(at('b5','mislead')+.34,{rot:-22},.14,'sine').to(at('b5','mislead')+.5,{rot:-34},.14,'sine');
 p.probeG.to(te+.25,{rot:-18},.3,'soft');p.wedge.set(-1,{m:0});[...hits].forEach((h,i)=>p.wedge.to(h-.1,{m:(i+1)/10},.3,'soft'));
 p.num=S.text('40%',{x:752,y:1150,size:206,weight:800,color:'#fff6dc',to:'#f7cf78',lift:20,thick:5,z:34});p.num.from(t4-.05,{s:.4,a:0},.45,'back');p.nl=S.text('no normal response',{x:752,y:1272,size:41,weight:700,color:'enamel',lift:5,thick:2,z:34});p.nl.from(tr,{a:0,y:'+=14'},.35,'out');Gn.add(p.num,p.nl);const k=Gn.kids,ix=k.indexOf(p.probeG);k.splice(ix,0,...k.splice(-2));
 p.heart=light([-560,-660,60,40],q=>{q.lineCap='round';for(const e of p.teeth.slice(0,4)){const a=e.a*Math.PI/180,P=r=>[Math.cos(a)*r,-Math.sin(a)*r];for(const[w,al,bl,cl]of[[60,.5,20,'255,80,44'],[22,.9,7,'255,130,90']]){blur(q,bl);q.strokeStyle=`rgba(${cl},${al})`;q.lineWidth=w;q.beginPath();q.moveTo(...P(410));q.lineTo(...P(580));q.stroke()}}},{x:p.PX,y:p.PY,z:-160,a:0});p.heart.to(th-.3,{a:.6},.6,'io');pulse(p.heart,.5,'a');Gn.add(p.heart)}

// ================================================================== H  a light box with exactly 62 films
const filmWall=(o={})=>{const g=S.group({order:o.order??0}),p={},W0=108,H0=105,Y0=600,cells=[];for(let r=0;r<7;r++)for(let c=0;c<10;c++)if(!((r===2||r===3)&&c>2&&c<7))cells.push([c,r]);
 p.box=S.paper(G.rect(-160,520,1400,1000),{color:'#dfeef2',to:'#9fc0cc',lift:0,rim:0,plies:0,grainy:false,rich:false,z:-300,paint:c=>{c.fillStyle=rad(c,430,860,760,[[0,'rgba(255,255,255,.95)'],[.6,'rgba(214,238,244,.4)'],[1,'rgba(40,80,110,.75)']]);c.fillRect(-160,520,1400,1000)}});g.add(p.box);
 const V=6,RT=[...Array(V)].map((_,v)=>{const r=rng(v*17+5);return G.tf(svg('M-19 60 C-18 30 -13 2 -7 -14 C-4 -21 4 -21 7 -14 C13 2 18 30 19 60Z'),{sx:v%2?-1:1,rot:(r()-.5)*11,x:(r()-.5)*7,y:(r()-.5)*5})}),film=draw=>{const w=104,h=102,k=2.6*LO,cv=createCanvas(w*k,h*k),c=cv.getContext('2d');c.scale(k,k);c.translate(w/2,h/2);draw(c);return cv},ROOTC={color:'#eef5f6',to:'#8fb0c0',lift:2.4,rim:.8,tex:.3},
  mk=v=>film(c=>{const r=rng(v*31+7);M.cut(c,G.rrect(-49,-48,98,96,7),{color:'#f3c14a',to:'#c98a24',lift:0,rim:1});M.hole(c,G.rrect(-43,-42,86,84,4),{color:'#1b3850',to:'#0b1c2e',depth:4,rough:0,sh:.7,paint:q=>{
     q.save();q.globalAlpha=.85;M.lines(q,Array.from({length:80},()=>{const x=-46+r()*92,y=-46+r()*92,a=r()*6.3,l=5+r()*10;return[[x,y],[x+Math.cos(a)*l,y+Math.sin(a)*l]]}),{color:'#7ea6bd',w:1.1,a:.5});q.restore();
     M.lines(q,G.offset(RT[v],3.6).map(e=>[...e,e[0]]),{color:'#e2f2f8',w:1.3,a:.8});M.cut(q,RT[v],ROOTC);const top=RT[v][0].reduce((m,e)=>e[1]<m[1]?e:m);M.lines(q,[[[top[0],top[1]+4],[top[0]*.7,20],[0,44]]],{color:'#5d7f92',w:1.1,a:.6});
     for(const d of[-40,40])M.cut(q,G.tf(svg('M-17 60 C-15 30 -11 0 -5 -20 C-3 -25 3 -25 5 -20 C11 0 15 30 17 60Z'),{x:d+(r()-.5)*4,y:6}),{color:'#a9c3cf',to:'#5c7f93',lift:2,rim:.6,tex:.3})}})}),
  // a lesion round the tip: the root stays in front of it
  les=v=>film(c=>{const r=rng(v*13+2),top=RT[v][0].reduce((m,e)=>e[1]<m[1]?e:m),L=G.blob(top[0]+(r()-.5)*5,top[1]+1,15.5+r()*4.5,14+r()*4,{seed:v+3,amp:.13});c.save();c.beginPath();c.rect(-43,-42,86,84);c.clip();c.shadowColor='rgba(255,90,40,.95)';c.shadowBlur=12*LO*2;M.cut(c,G.offset(L,2.6),{color:'#ff8344',to:'#e2432c',lift:0,rim:.5});c.shadowColor='transparent';M.hole(c,L,{color:'#3a0c10',to:'#0f0306',depth:5,rough:0});M.cut(c,RT[v],ROOTC);const u=c.createLinearGradient(0,top[1],0,top[1]+26);u.addColorStop(0,'rgba(200,40,20,.45)');u.addColorStop(1,'rgba(200,40,20,0)');c.save();trace(c,RT[v]);c.clip();c.fillStyle=u;c.fillRect(-43,-42,86,60);c.restore();M.lines(c,[[[top[0],top[1]+4],[top[0]*.7,20],[0,44]]],{color:'#3a1a22',w:1.4,a:.85});c.restore()});
 let sp=null,ls=null;const N=cells.length;p.n=N;
 p.films=S.dyn((c,t)=>{if(!sp){const id=[0,1,2,3,4,5];sp=id.map(mk);ls=id.map(les)}cells.forEach(([q,r],i)=>{const x=W0*(q+.5),y=Y0+H0*(r+.5),u=clamp((t-p.t0-(q+r)*.018)/.3);if(u<=0)return;const e=E.back(u),rot=Math.sin(i*7.3)*.014;c.save();c.translate(x,y);c.rotate(rot);c.scale(e,e);c.fillStyle='rgba(10,30,50,.34)';c.fillRect(-45,-42,97,96);const v=(i*7+r*3+q)%V;c.drawImage(sp[v],-52,-51,104,102);
   const b=clamp((t-p.t1-(9-q)*.05-r*.09)/.34);if(b>0){const k=Math.max(.02,E.back(b)),[tx,ty]=RT[v][0].reduce((m,e)=>e[1]<m[1]?e:m);if(b<1){c.save();c.beginPath();c.arc(tx,ty,30*k,0,7);c.clip();c.drawImage(ls[v],-52,-51,104,102);c.restore()}else c.drawImage(ls[v],-52,-51,104,102);if(b<1){c.globalCompositeOperation='screen';c.globalAlpha=(1-b)*.7;c.fillStyle='#ffb070';c.fillRect(-43,-42,86,84);c.globalAlpha=1;c.globalCompositeOperation='source-over'}}c.restore()})},{z:-120});g.add(p.films);
 p.sign=free([-250,-128,250,128],c=>{lit.cut(c,G.rrect(-240,-116,480,232,22),{color:'#1a2c42',to:'#0a1524',lift:0,rim:1.6,th:0});lit.cut(c,G.rrect(-228,-104,456,208,14),{color:'gold',lift:4});M.foil(c,-228,-104,456,208,{a:.5});lit.hole(c,G.rrect(-221,-97,442,194,10),{color:'#13263a',to:'#0a1626',depth:8})},{x:540,y:Y0+H0*3,z:30,lift:30});g.add(p.sign);
 // dark room in front of the box
 p.edge=free([-120,540,1200,1460],c=>{for(const m of[1,-1]){const X=x=>540+m*(x-540);lit.cut(c,[[[X(-120),540],[X(6),540],[X(14),800],[X(4),1100],[X(18),1460],[X(-120),1460]]],{color:'#0d1a2a',to:'#060c18',lift:12,rim:1.6})}
   lit.cut(c,[[[-120,1346],[300,1338],[700,1342],[1200,1334],[1200,1470],[-120,1470]]],{color:'#0f1c2e',to:'#070d19',lift:14,rim:1.8})},{z:64,lift:24});g.add(p.edge);
 g.p=p;return g};
const tb6=B.b6.t0,Hn=filmWall({order:9});Hn.show(tb6-.42);Hn.px=270;Hn.py=1010;Hn.to(tb6-.5,{s:1.62},0).to(at('b6','every')-.95,{s:1},1.05,'io');
{const p=Hn.p,te=at('b6','every'),tl=at('b6','lesion');if(p.n!==62)throw Error('films '+p.n);p.t0=tb6-1.4;p.t1=te+.05;Hn.from(tb6-.42,{x:1260},.5,'soft');S.sfx(tb6-.4,'slide',.8);S.sfx(te+.1,'whoosh',.6);
 p.sg=S.group({x:540,y:915});p.sign.k.x=p.sign.k.y=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];p.sg.add(p.sign);p.q1=S.text('Yellow teeth,\nno response',{x:0,y:0,size:66,weight:800,color:'#ffe9b0',to:'#f5bd4e',lift:6,thick:2,z:32,lh:1.08});p.sg.add(p.q1);Hn.add(p.sg);Hn.kids.splice(Hn.kids.indexOf(p.edge),0,Hn.kids.pop());p.sg.to(te-.2,{fold:89},.16,'in').to(te-.03,{fold:0},.24,'back');p.q1.hide(te-.035);S.sfx(te-.06,'flip',.8);
 p.num=S.text('62 of 62',{x:0,y:-2,size:112,weight:800,color:'#fff3d0',to:'#ffc861',lift:7,thick:3,z:32});p.nl=S.text('lesion at the apex',{x:0,y:57,size:40,weight:700,color:'enamel',lift:4,thick:1,z:32});p.sg.add(p.num,p.nl);p.num.show(te-.035);{const tl2=at('b6','already')+.12;p.num.to(tl2-.05,{y:-23},.3,'io');p.nl.from(tl2,{a:0,y:'+=16'},.35,'out')}}

// ================================================================== I  the root tip, very close
const apexSet=(o={})=>{const g=S.group({order:o.order??0}),p={};
 const ROOT='M30 2300 L196 1540 C236 1380 268 1180 322 1010 C356 900 402 800 456 760 C486 738 528 730 566 740 C622 756 652 812 678 896 C730 1066 764 1260 800 1400 L836 1540 L1010 2300Z',CEN=[[512,2280],[516,1540],[522,1300],[530,1100],[540,950],[556,850],[590,772],[606,742]];
 const rO=halves(ROOT,360),cen=G.smooth(CEN,false)[0],thr=(()=>{const l=[],r=[],n=cen.length;cen.forEach(([x,y],i)=>{const a=cen[Math.max(0,i-1)],b=cen[Math.min(n-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,u=i/n,w=u>.965?lerp(5,13,(u-.965)/.035):lerp(17,5,u/.965);l.push([x+nx*w,y+ny*w]);r.unshift([x-nx*w,y-ny*w])});return[[...l,...r]]})(),hT=halves(thr,360),off=d=>G.smooth(G.offset([rO],d)[0].filter((_,i)=>i%6===0))[0];
 // marrow behind everything, with the vessels that keep the pulp alive
 p.floor=S.paper(G.rect(-160,520,1400,1000),{color:'#7c2f22',to:'#3a120e',lift:0,rim:0,plies:0,grainy:false,rich:false,z:-620,paint:c=>{c.fillStyle=rad(c,560,800,640,[[0,'rgba(255,150,80,.45)'],[.6,'rgba(120,40,24,.1)'],[1,'rgba(20,4,6,.6)']]);c.fillRect(-160,520,1400,1000);const r=rng(4);for(let i=0;i<260;i++){const x=-60+r()*1200,y=540+r()*900,q=8+r()*22;M.cut(c,G.blob(x,y,q,q*.9,{seed:i+1,amp:.1}),{color:r()>.5?'#e8a24e':'#d98440',to:'#a8542a',a:.5,lift:3,rim:.6,rough:0,tex:.2})}}});g.add(p.floor);
 const open=(sd,pitch,strut,keep)=>M.cells(-140,520,1360,980,pitch,sd,{strut,jit:.95,keep}).map(q=>q.q),near2=(x,y,d)=>{let m=1e9;for(let i=0;i<rO.length;i+=3)m=Math.min(m,Math.hypot(rO[i][0]-x,rO[i][1]-y));return m<d||(y>800&&x>rO[180]?.[0]&&false)};
 const inside=(x,y)=>{let r=false;for(let i=0,j=rO.length-1;i<rO.length;j=i++){const[a,b]=rO[i],[c,d]=rO[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
 p.b2=S.paper([[[-160,520],[1240,520],[1240,1520],[-160,1520]],...open(7,74,13)],{color:'#b07a3f',to:'#6d4420',lift:16,thick:6,z:-380,rough:.9,plies:0,grainy:false,sh:.8});warm(p.b2);g.add(p.b2);
 const sock=off(30),FR=open(23,104,24,([x,y])=>!inside(x,y)&&!near2(x,y,96));
 p.b1=S.paper([[[-160,520],[1240,520],[1240,1520],[-160,1520]],sock,...FR],{color:'#f0d49a',to:'#c6985a',lift:24,thick:9,z:-60,rough:1.1,plies:0,grainy:false,sh:.85,paint:c=>{const r=rng(5),L=[];for(let i=0;i<420;i++){const x=-60+r()*1200,y=540+r()*900,a=r()*6.3,l=8+r()*22;L.push([[x,y],[x+Math.cos(a)*l*.5+2,y+Math.sin(a)*l*.5],[x+Math.cos(a+.4)*l,y+Math.sin(a+.4)*l]])}for(const q of FR)for(const[d,a]of[[7,.42],[14,.26],[22,.16]]){const l=soft(G.offset([q],d)[0],2);M.lines(c,[[...l,l[0]]],{color:'#8a5a26',w:1.6,a});M.lines(c,[[...l,l[0]].map(([x,y])=>[x+1.4,y+1.8])],{color:'#fffaf0',w:1.2,a:a*.9})}M.lines(c,L,{color:'#8a5a26',w:1.4,a:.3});M.lines(c,L.map(q=>q.map(([x,y])=>[x+1.3,y+1.6])),{color:'#fff6dc',w:1.1,a:.4});
   // lamina dura: the bright line on the film
   for(const[d,k,w,a]of[[37,'#fffbe9',12,1],[50,'#b98a4c',2.4,.7],[60,'#fff3d2',2,.5]]){const q=off(d);M.lines(c,[[...q,q[0]]],{color:k,w,a})}}});warm(p.b1);
 // ligament: dark gap with fibres
 p.pdl=S.paper([off(44)],{color:'#7d2c2c',to:'#3c1013',lift:0,rim:0,z:-70,plies:0,grainy:false,paint:c=>{const A=off(3),b=off(33),r=rng(12),F=[];for(let i=0;i<A.length;i+=1){const j=Math.round(i/A.length*b.length+(r()-.5)*7+b.length)%b.length;F.push([A[i],[(A[i][0]+b[j][0])/2+(r()-.5)*5,(A[i][1]+b[j][1])/2+(r()-.5)*5],b[j]])}M.lines(c,F,{color:'#ffb79c',w:2.6,a:.62});M.lines(c,F.filter((_,i)=>i%3===0).map(q=>q.map(([x,y])=>[x+2,y+2])),{color:'#4a0f14',w:1.8,a:.6})}});g.add(p.pdl,p.b1);
 // the root: cement, then the rings
 const inn=off(-34),h1=halves([inn],360),CO=[h1,...[.24,.46,.64,.79,.9].map(u=>mixP(h1,hT,u,3)),hT];p.r=[];
 const pit=S.paper([grow(CO[5],-1)],{color:'#360d0c',to:'#1b0608',lift:0,rim:0,plies:0,grainy:false,z:-420});g.add(pit);p.core=S.paper(thr,{color:'#ff5248',to:'#ea3a35',lift:5,thick:2,rim:1,plies:0,grainy:false,z:-400});g.add(p.core);
 for(let i=5;i>=1;i--){const n=S.paper(G.add([grow(CO[i-1],26)],[CO[i]]),{color:RINGC[i],to:mix(RINGC[i],'#6a2f0e',.25),lift:14,thick:4,tex:.34,rough:.8,plies:0,grainy:false,z:-60*i,sh:.8,seed:80+i,paint:ringPaint(CO[i-1],CO[i],i+1,{warm:i>2?(i-2)/3:0})});g.add(warm(n));p.r[i]=n}
 p.cem=S.paper(G.add([rO],[h1]),{color:'#ffdf9c',to:'#d79a48',lift:18,thick:7,z:-10,rough:1,plies:0,grainy:false,sh:.8,paint:c=>{for(let k=1;k<7;k++){const q=off(-k*5);M.lines(c,[[...q,q[0]]],{color:k%2?'#8a5418':'#fffaf0',w:1.8,a:.4})}}});g.add(warm(p.cem));
 // artery, vein and nerve enter beside the tip
 p.ves=free([420,520,1000,800],c=>{c.beginPath();c.rect(420,520,580,232);c.clip();for(const[x,k,w,d,sd]of[[604,'#d8393a',13,-62,3],[616,'#5a6fb8',12,-40,8],[592,'#f0c14a',9,-96,5]])M.vessels(c,{from:[x,742],dir:d,len:190,w,color:k,seed:sd,depth:4,curl:.8,lift:5,spread:.9})},{z:20,lift:8});g.add(p.ves);
 // light that runs once round the ligament line
 const run=(()=>{const q=off(18),n=q.length;let a=0;q.forEach((v,i)=>{if(v[1]>q[a][1]&&v[0]<540)a=i});const z=[...q.slice(a),...q.slice(0,a)].filter(v=>v[1]<1440);return z})();p.run=run;
 p.dusk=light([-160,520,1240,1540],q=>{q.fillStyle='rgba(26,8,14,.62)';q.fillRect(-160,520,1400,1020);q.globalCompositeOperation='destination-out';q.lineJoin='round';for(const[w,a,bl]of[[150,.55,34],[74,.9,14]]){blur(q,bl);q.strokeStyle=`rgba(0,0,0,${a})`;q.lineWidth=w;q.beginPath();run.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke()}blur(q,40);q.fillStyle='rgba(0,0,0,.75)';q.beginPath();q.ellipse(560,900,120,190,0,0,7);q.fill()},{z:0,a:0,blend:'source-over'});
 p.light=S.dyn((c,t)=>{const m=p.light.get('m',t);if(m<=0)return;const n=Math.floor(m*(run.length-1));c.lineCap=c.lineJoin='round';c.globalCompositeOperation='screen';for(const[w,a,cl,op]of[[92,.16,'255,150,40','screen'],[46,.4,'255,170,50','screen'],[20,1,'255,190,48','source-over'],[9,1,'255,240,190','source-over']]){c.globalCompositeOperation=op;c.strokeStyle=`rgba(${cl},${a*(.86+.14*Math.sin(t*4))})`;c.lineWidth=w;c.beginPath();for(let i=0;i<=n;i++)i?c.lineTo(...run[i]):c.moveTo(...run[i]);c.stroke()}if(m<1){const[x,y]=run[n];c.fillStyle=rad(c,x,y,70,[[0,'rgba(255,244,200,1)'],[.3,'rgba(255,206,100,.6)'],[1,'rgba(255,190,80,0)']]);c.fillRect(x-70,y-70,140,140)}c.globalCompositeOperation='source-over'},{z:-10});g.add(p.dusk,p.light);
 p.glow=light([300,640,800,1540],q=>{q.lineCap='round';for(const[w,a,bl,cl]of[[70,.4,26,'255,54,28'],[24,.6,9,'255,90,50']]){blur(q,bl);q.strokeStyle=`rgba(${cl},${a})`;q.lineWidth=w;q.beginPath();cen.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke()}},{z:-300,a:.8});pulse(p.glow,.4,'a');g.add(p.glow);
 // a round bur, huge and dark, close to us
 p.bur=S.group({x:930,y:1250,rot:-38,z:80,s:1.22});const bur=free([-190,-190,190,900],c=>{const cut=(q,k,o={})=>lit.cut(c,q,{color:k,lift:9,rim:1.8,...o});cut('M-46 120 L46 120 L58 330 L58 900 L-58 900 L-58 330Z','#5b6b82',{cyl:'x'});cut(G.rrect(-66,330,132,60,14),'gold',{cyl:'x'});cut(G.ellipse(0,0,162,158,90),'#46566e',{to:'#121c2e',lift:12});
   c.save();c.beginPath();c.ellipse(0,0,160,156,0,0,7);c.clip();for(let k=-4;k<=4;k++){const x=k*46,w=30,f=y=>x+Math.sin((y+160)/320*Math.PI)*70*(k<0?-.2:.4)+k*6*Math.cos(y/160),q=[],z=[];for(let y=-170;y<=170;y+=10){q.push([f(y),y]);z.unshift([f(y)+w,y+8])}lit.cut(c,[[...q,...z]],{color:k%2?'#8495ad':'#75869f',to:'#1d2a40',lift:9,rim:2})}c.fillStyle=rad(c,-60,-70,260,[[0,'rgba(255,255,255,.34)'],[.4,'rgba(255,255,255,0)'],[1,'rgba(2,6,18,.62)']]);c.fillRect(-170,-170,340,340);c.restore()},{px:0,py:0,lift:46,sh:.8});p.bur.add(bur);g.add(p.bur);
 g.p=p;return g};
const tb7=B.b7.t0,In=apexSet({order:8.5});In.show(tb7-.5);
Hn.exit(tb7-.34,{x:-1300},.55,'io');In.hide(B.b8.t0+.12);In.px=560;In.py=760;In.to(tb7-.5,{s:1.0},0).to(tb7,{s:1.07},B.b7.t1-tb7,'sine');S.sfx(tb7-.32,'slide',.8);
{const p=In.p,ta=at('b7','apex'),tr=at('b7','reach'),tu=at('b7','bur');p.light.set(-1,{m:0}).to(at('b7','check'),{m:1},ta+.35-at('b7','check'),'sine');p.dusk.to(at('b7','check')-.05,{a:1},.4,'io').to(tr-.3,{a:.35},.5,'io');S.sfx(at('b7','check'),'whoosh',.5);
 p.bur.from(tr-.35,{x:1500,y:1720},.7,'out');p.bur.to(tu+.12,{x:'+=36',y:'+=30'},.16,'sine').to(tu+.3,{x:1560,y:1780},.75,'in')}

// ================================================================== J  two doors, two reasons
const doors=(o={})=>{const g=S.group({order:o.order??0}),p={},TOP=664,SPR=884,BOT=1222,arch=(x0,x1,d=0,b=0)=>{const cx=(x0+x1)/2,r=(x1-x0)/2+d,q=[];for(let k=0;k<=40;k++){const a=Math.PI*(1+k/40);q.push([cx+Math.cos(a)*r,SPR+Math.sin(a)*r])}return[[...q,[cx+r,BOT+b],[cx-r,BOT+b]]]},DX=[[62,498],[582,1018]],AL=arch(...DX[0]),AR=arch(...DX[1]);
 p.L=S.group({});p.Rr=S.group({});g.add(p.L,p.Rr);
 // inside, left: the core is burning
 p.left=S.paper(arch(62,498,14,14),{color:'#3a0f14',to:'#14050a',lift:0,rim:0,plies:0,grainy:false,rich:false,z:-420,paint:c=>{c.fillStyle=rad(c,280,920,430,[[0,'rgba(255,120,50,.9)'],[.45,'rgba(200,44,26,.5)'],[1,'rgba(40,4,10,0)']]);c.fillRect(0,600,560,700);
   for(let k=8;k>=1;k--){const n=17,q=[];for(let i=0;i<n*2;i++){const a=(i+(k%2)*.9)/(n*2)*TAU,r=(70+k*48)*(i%2?1.07:.80);q.push([280+Math.cos(a)*r*.92,926+Math.sin(a)*r])}M.cut(c,[q],{color:mix('#ffb04a','#6a1218',k/8),to:mix('#e8481c','#2c070d',k/8),lift:9,rim:1,rough:.5})}
   c.save();c.translate(284,786);c.scale(.66,.66);heroPaint(c,{fat:2.4,core:'#ff3a20',lift:20});const bl=px=>{c.filter=`blur(${px*Math.hypot(c.getTransform().a,c.getTransform().b)}px)`};
   c.lineCap='round';for(const[w,a,b,cl,m]of[[250,.62,40,'206,24,14','source-over'],[130,.6,26,'236,44,16','source-over'],[70,.7,16,'255,96,30','screen'],[30,.9,7,'255,180,80','screen']]){c.globalCompositeOperation=m;bl(b);c.strokeStyle=`rgba(${cl},${a})`;c.lineWidth=w;c.beginPath();c.moveTo(4,-420);c.bezierCurveTo(-4,-200,8,0,2,196);c.stroke()}c.filter='none';c.globalCompositeOperation='source-over';
   M.cut(c,threadP(2.7),{color:'#ff3c22',to:'#e41c16',lift:5,rim:1.2});M.cut(c,threadP(1.3),{color:'#ffcf72',to:'#ff9436',lift:3,rim:.7});M.cut(c,threadP(.5),{color:'#fffbe6',lift:1,rim:.3});
   const r=rng(4);for(let i=0;i<120;i++){const y=-260+r()*500,w=20+r()*r()*110,x=4+(r()>.5?1:-1)*w;M.cut(c,G.ellipse(x,y,5+r()*2.4,4.4+r()*2,12),{color:r()>.3?'#7a3f92':'#ffb08a',to:'#4b2260',lift:3,rim:.6,rough:0,tex:0})}c.restore()}});p.L.add(p.left);
 // inside, right: the root tip with a lesion, its core dark
 p.right=S.paper(arch(582,1018,14,14),{color:'#e2b878',to:'#8f5f30',lift:0,rim:0,plies:0,grainy:false,rich:false,z:-420,paint:c=>{const bx=[[[560,600],[1040,600],[1040,1270],[560,1270]]];M.trabecle(c,bx,{seed:31,pitch:62,open:.84,strut:.24,keep:([x,y])=>Math.hypot(x-800,y-866)>176&&!(y>900&&Math.abs(x-800)<160)});
   const les=(r,k)=>G.blob(800,862,r*1.04,r,{seed:6,amp:.07}),L=[[176,'#d8a662'],[158,'#c4704a'],[140,'#d9432f'],[120,'#a32021'],[98,'#661016'],[74,'#38070c']];L.forEach(([r,k],i)=>M.hole(c,les(r),{color:k,to:mix(k,'#1a0406',.3),depth:11,rough:1,lip:'rgba(255,214,170,.5)'}));
   const rr=rng(8);for(let i=0;i<150;i++){const a=rr()*TAU,d=60+rr()*92,x=800+Math.cos(a)*d*1.04,y=862+Math.sin(a)*d;M.cut(c,G.ellipse(x,y,3.6+rr()*2.4,3+rr()*2,10),{color:rr()>.4?'#8a3a7a':'#f0907a',lift:2,rim:.4,rough:0,tex:0})}
   c.save();c.translate(800,1452);c.scale(.8,.8);heroPaint(c,{dead:true,fat:2.6,lift:16});c.restore()}});p.Rr.add(p.right);
 p.hot=light([0,600,560,1300],q=>{q.fillStyle=rad(q,284,900,300,[[0,'rgba(255,160,70,.8)'],[.4,'rgba(255,80,34,.3)'],[1,'rgba(255,40,20,0)']]);q.fillRect(0,600,560,700)},{z:-300,a:0});p.L.add(p.hot);
 p.ring=light([560,600,1060,1160],q=>{q.lineWidth=26;blur(q,14);q.strokeStyle='rgba(255,84,40,.95)';q.lineCap='round';q.beginPath();q.ellipse(800,862,160,154,0,2.16,7.26);q.stroke()},{z:-300,a:0});p.Rr.add(p.ring);
 // two leaves: night blue lacquer, gold inlay, a small yellow tooth on each, and a lock
 const leaf=(x0,x1,A)=>free([x0-8,TOP-8,x1+8,BOT+10],c=>{const cx=(x0+x1)/2;lit.cut(c,A,{color:'#1f3f7c',to:'#0f1f48',lift:0,rim:1.8});c.save();trace(c,A);c.clip();
   const gr=[];for(let k=0;k<46;k++){const x=x0+k*10;gr.push([[x,TOP-10],[x+3*Math.sin(k),900],[x+2*Math.cos(k*2),BOT+10]])}M.lines(c,gr,{color:'#0a1536',w:1.6,a:.4});c.restore();
   const ins=(d,k,w)=>{const q=G.offset(A,-d)[0];M.lines(c,[[...q,q[0]]],{color:k,w,emboss:.4})};ins(16,'#f0c25a',5);ins(28,'#c8922e',2);
   for(let k=0;k<7;k++){const R=164-k*17;M.hole(c,G.blob(cx,SPR+8,R,R*.99,{seed:3,amp:.018}),{color:mix('#1a3a78','#0b1a42',k/7),to:mix('#122a5c','#070f2a',k/7),depth:6,rough:.4,lip:k%2?'rgba(120,160,230,.4)':'rgba(240,194,90,.85)'})}
   c.save();c.translate(cx,SPR+22);c.scale(.208,.208);heroPaint(c,{open:false,lift:30});c.restore();
   M.hole(c,G.rrect(x0+46,1070,x1-x0-92,112,12),{color:'#17336e',to:'#0c1c46',depth:8});c.save();c.beginPath();c.roundRect(x0+48,1072,x1-x0-96,108,10);c.clip();for(const m of[-1,1])for(let k=0;k<7;k++)M.lines(c,[[...G.ellipse(cx+m*116,1126,9+k*12,9+k*11,60)[0],[cx+m*116+9+k*12,1126]]],{color:k%2?'#4a76c4':'#e6b34c',w:k%2?1.6:2.6,a:.75});c.restore();
   const sh=G.tf(svg('M0 -58 C18 -46 34 -44 50 -44 C54 -8 42 34 0 58 C-42 34 -54 -8 -50 -44 C-34 -44 -18 -46 0 -58Z'),{x:cx,y:1126});M.cut(c,sh,{color:'gold',to:'gold2',lift:9,rim:1.6});M.foil(c,cx-54,1064,108,124,{a:.5});M.lines(c,G.offset(sh,-8).map(q=>[...q,q[0]]),{color:'#7a4c10',w:2,a:.7});
   M.hole(c,[...G.ellipse(cx,1114,12,12,30)],{color:'#050a1c',depth:6,rough:0});M.hole(c,[[[cx-6,1120],[cx+6,1120],[cx+11,1150],[cx-11,1150]]],{color:'#050a1c',depth:5,rough:0})},{lift:16,sh:.8,z:-60});
 p.dl=leaf(...DX[0],AL);p.dl.px=62;p.dl.py=950;p.dr=leaf(...DX[1],AR);p.dr.px=1018;p.dr.py=950;p.L.add(p.dl);p.Rr.add(p.dr);
 // stone front, one half on each side
 const half=(x0,x1,A,dx)=>warm(S.paper([[[x0,520],[x1,520],[x1,1560],[x0,1560]],...A],{color:'#efe0bd',to:'#b99a6a',lift:30,thick:10,z:0,rough:.8,plies:0,rich:false,sh:.85,paint:c=>{const r=rng(14),J2=[];
   for(let k=0;k<8;k++){const y=640+k*88;J2.push([[-160,y],[1240,y]]);for(let x=-160+(k%2)*90;x<1240;x+=180)J2.push([[x+r()*20,y],[x+r()*6,y+88]])}M.lines(c,J2,{color:'#7a5c34',w:3,a:.4});M.lines(c,J2.map(q=>q.map(([x,y])=>[x+2,y+3])),{color:'#fffaf0',w:2,a:.5});
   const ch=[];for(let k=0;k<150;k++){const x=lerp(x0,x1,r()),y=600+r()*640,l=5+r()*9;ch.push([[x,y],[x+l,y-l*.5]])}M.lines(c,ch,{color:'#8a6a3c',w:2,a:.3});
   for(const[d,k,l]of[[52,'#e8d2a2',10],[34,'#f8ebcb',7],[17,'#d9bb82',6]])M.cut(c,G.add(arch(...dx,d,40),arch(...dx)),{color:k,to:mix(k,'#8a6636',.35),lift:l,rim:1.4,rough:.7});
   const cx=(dx[0]+dx[1])/2,R=218;for(let k=0;k<=16;k++){const a=Math.PI*(1+k/16);M.lines(c,[[[cx+Math.cos(a)*(R+18),SPR+Math.sin(a)*(R+18)],[cx+Math.cos(a)*(R+51),SPR+Math.sin(a)*(R+51)]]],{color:'#6e4f28',w:3,a:.55,emboss:.5})}
   M.cut(c,[[[cx-26,SPR-R-58],[cx+26,SPR-R-58],[cx+19,SPR-R+6],[cx-19,SPR-R+6]]],{color:'gold',to:'gold2',lift:7});
   M.cut(c,[[[-160,BOT+2],[1240,BOT+2],[1240,1560],[-160,1560]]],{color:'#d8bd8a',to:'#8d6c40',lift:10,rim:1.6});M.cut(c,[[[-160,BOT+2],[1240,BOT+2],[1240,BOT+18],[-160,BOT+18]]],{color:'#fbf0d2',to:'#e2c890',lift:6,rim:1.2})}}));
 p.L.add(half(-160,543,AL,DX[0]));p.Rr.add(half(537,1240,AR,DX[1]));
 // the statement: a medallion with twelve stars
 p.seal=free([-80,-80,80,80],c=>{lit.cut(c,G.ellipse(0,0,68,68,90),{color:'gold',to:'gold2',lift:0,rim:1.6});M.foil(c,-70,-70,140,140,{a:.5});M.hole(c,G.ellipse(0,0,57,57,90),{color:'#2450a6',to:'#132c66',depth:7});for(let k=0;k<12;k++){const a=k/12*TAU;M.cut(c,star(Math.cos(a)*40,Math.sin(a)*40,9.6,4.2),{color:'#ffe08a',to:'#f0b43c',lift:3,rough:0,rim:.5,tex:0})}},{x:540,y:694,z:14,lift:16});g.add(p.seal);
 g.p=p;return g};
const tb8=B.b8.t0,Jn=doors({order:11});Jn.show(tb8-.5);
{const p=Jn.p,tp=at('b8','irreversible'),tl=at('b8','apical'),tt=at('b8','treatment'),ts=at('b8','statement'),tr=at('b8','reserves');p.L.from(tb8-.46,{x:-720},.46,'in');p.Rr.from(tb8-.46,{x:720},.46,'in');Jn.to(tb8,{y:12},.05,'out').to(tb8+.05,{y:-6},.08,'io').to(tb8+.13,{y:0},.14,'io');Jn.hide(B.b9.t0+.16);S.sfx(tb8-.42,'slide',.8);S.sfx(tb8-.02,'thud',.9);
 p.seal.from(ts-.12,{s:2.1,a:0},.26,'in');S.sfx(ts+.12,'thud',.6);
 const plate=(x,t,tx)=>{const n=S.tag(tx,{x,y:1282,size:38,color:'gold',lift:10,z:10,r:12});n.from(t,{sy:0},.35,'soft');Jn.add(n);return n};
 for(const[d,t,sg]of[[p.dl,tp,1],[p.dr,tl,-1]]){d.to(t-.12,{flip:-5*sg},.12,'sine').to(t,{flip:79*sg},.62,'soft');d.to(t,{shade:.25},.5,'io');S.sfx(t-.05,'whoosh',.7)}
 p.pl=plate(280,tp+.15,'Irreversible pulpitis');p.pr=plate(800,tl+.12,'Apical periodontitis');
 p.hot.to(tp,{a:.75},.5,'io');pulse(p.hot,.5,'a',t=>beat(t*1.6));p.ring.to(tl+.2,{a:.8},.5,'io');pulse(p.ring,.35,'a');
 // both locks catch the light when treatment is reserved
 p.gl=S.dyn((c,t)=>{for(const x of[280,800]){const u=(t-tr-(x>500?.12:0))/.7;if(u<=0||u>=1)continue;const k=Math.sin(u*Math.PI);c.globalCompositeOperation='screen';c.fillStyle=rad(c,x-20,1096,90*k+1,[[0,'rgba(255,250,220,1)'],[.12,'rgba(255,226,140,.8)'],[1,'rgba(255,200,90,0)']]);c.fillRect(x-120,996,200,200);c.save();c.translate(x-20,1096);c.rotate(u*.9);c.fillStyle='rgba(255,252,232,.95)';trace(c,star(0,0,62*k,5*k,4));c.fill();c.restore();c.globalCompositeOperation='source-over'}},{z:20});Jn.add(p.gl);
 // treatment hangs between them: a file that turns to the reason
 p.fg=S.group({x:540,y:756,z:60});p.file=K.file(S,{x:0,y:0,s:.84,color:'purple'});const w=S.paper(G.rect(-3,-14,6,44),{color:'gold2',lift:6,thick:1,plies:0});p.file.k.y=[{t:-1e9,d:0,a:462,b:462,e:E.lin}];p.fg.add(w,p.file);Jn.add(p.fg);
 p.fg.from(tt-.2,{y:'-=700'},.6,'soft').to(tp+.1,{rot:6},.6,'spring').to(tl+.1,{rot:-6},.7,'spring');S.sfx(tt,'drop',.6)}

// ================================================================== K  empty scales: nobody has weighed treating against waiting
const scales=(o={})=>{const g=S.group({order:o.order??0}),p={},PX=540,PY=742,ARM=352;
 p.bg=S.paper(G.rect(-160,520,1400,1000),{color:'#1a1330',to:'#0d0819',lift:0,rim:0,plies:0,grainy:false,rich:false,z:-700,paint:c=>{for(let k=13;k>=1;k--){const q=G.blob(560,930,60+k*62,48+k*50,{seed:5,amp:.045});M.cut(c,q,{color:mix('#6b4a86','#1c1436',Math.sqrt(k/13)),to:mix('#3a2654','#0d0819',Math.sqrt(k/13)),lift:11,rim:1.1,rough:.7,tex:.45});M.lines(c,G.offset(q,-14).map(v=>[...v,v[0]]),{color:'#0b0617',w:1.6,a:.3})}}});g.add(p.bg);
 p.ray=light([-160,520,1240,1480],q=>{blur(q,26);const d=q.createLinearGradient(60,540,620,1400);d.addColorStop(0,'rgba(255,214,150,.55)');d.addColorStop(1,'rgba(255,190,120,.02)');q.fillStyle=d;q.beginPath();q.moveTo(-60,500);q.lineTo(230,500);q.lineTo(1010,1480);q.lineTo(330,1480);q.closePath();q.fill()},{z:-300});g.add(p.ray);
 // dust in the light: nothing else moves here
 p.dust=S.dyn((c,t)=>{const r=rng(3);for(let i=0;i<54;i++){const u=r(),v=(r()+t*.018*(1+r()))%1,x=lerp(40,560,v)+u*230*(1+v)+12*Math.sin(t*.8+i),y=560+v*800,a=.25+.55*Math.abs(Math.sin(t*1.1+i*1.7));c.fillStyle=`rgba(255,232,186,${a*.8})`;c.beginPath();c.arc(x,y,1.4+r()*2.6,0,7);c.fill()}},{z:-120});g.add(p.dust);
 // column
 p.col=free([390,560,690,1500],c=>{const cut=(q,k,o2={})=>lit.cut(c,q,{color:k,to:k==='gold'?'gold2':undefined,lift:8,rim:1.6,...o2});cut([[[506,800],[574,800],[590,1500],[490,1500]]],'gold',{cyl:'x'});for(let k=0;k<4;k++)lit.line(c,[[518+k*15,812],[514+k*17,1500]],{color:'#6b430e',w:2.4,a:.6});
   cut(G.rrect(478,792,124,26,8),'gold',{cyl:'x'});cut(G.rrect(490,1008,100,22,8),'gold',{cyl:'x'});cut(G.rrect(484,1030,112,14,6),'gold2',{cyl:'x'})},{z:-60,lift:26});g.add(p.col);
 // beam
 p.beam=S.group({x:PX,y:PY});const bm=free([-420,-90,420,70],c=>{lit.cut(c,svg('M-372 -4 C-250 -8 -130 -24 -62 -50 C-40 -76 40 -76 62 -50 C130 -24 250 -8 372 -4 C384 0 384 18 372 20 C250 18 130 26 62 40 C40 58 -40 58 -62 40 C-130 26 -250 18 -372 20 C-384 18 -384 0 -372 -4Z'),{color:'gold',to:'gold2',lift:0,rim:2});M.foil(c,-380,-80,760,140,{angle:-20,a:.55});
   for(const m of[-1,1]){M.lines(c,[[[m*70,-22],[m*150,-8],[m*250,4],[m*350,7]],[[m*70,22],[m*150,16],[m*250,12],[m*350,9]]],{color:'#6b430e',w:2.4,a:.65,emboss:.5});for(let k=0;k<9;k++)M.hole(c,G.ellipse(m*(104+k*27),4+k*.6,6.5-k*.4,6.5-k*.4,16),{color:'#4c2c0a',depth:3,rough:0})}
   for(let k=0;k<4;k++)M.cut(c,G.ellipse(0,-6,44-k*11,44-k*11,60),{color:k%2?'#8c5a16':'#f3c65a',to:k%2?'#5e390c':'#c98e2c',lift:5,rim:1.2});
   for(const m of[-1,1])lit.cut(c,G.ellipse(m*ARM,8,17,17,30),{color:'gold',to:'gold2',lift:6})},{px:0,py:0,lift:22,sh:.8});p.beam.add(bm);p.beam.k.z=[{t:-1e9,d:0,a:10,b:10,e:E.lin}];
 // pans hang straight down whatever the beam does
 const pan=m=>{const n=S.group({z:26}),get=n.get.bind(n);n.get=(k,t)=>{if(k==='x'||k==='y'){const a=p.beam.get('rot',t)*Math.PI/180;return k==='x'?PX+Math.cos(a)*m*ARM-Math.sin(a)*10:PY+Math.sin(a)*m*ARM+Math.cos(a)*10}if(k==='rot')return get(k,t)+1.4*Math.sin(t*1.7+m)-p.beam.get('rot',t)*.25;return get(k,t)};
   const body=free([-200,-20,200,470],c=>{for(const x of[-150,0,150]){const L=[],y1=x?318:330;for(let k=0;k<=26;k++){const u=k/26;L.push([x*u,14+(y1-14)*u])}lit.line(c,L,{color:'#8a5a1c',w:4.4,a:1});for(let k=1;k<26;k++){const[x0,y0]=L[k];M.cut(c,G.tf(G.ellipse(0,0,4.6,7.4,12),{x:x0,y:y0,rot:Math.atan2(-x,y1)*57}),{color:k%2?'#ffd970':'#c98e2c',to:'#8a5a1c',lift:2,rim:.6,rough:0,tex:0})}}
     // cobweb between the chains
     const A=[0,40],sp=[-150,-96,-46,0,46,96,150].map(x=>[x*.96,x?308:316]),W=[];sp.forEach(q=>W.push([A,q]));for(let k=1;k<9;k++){const u=k/9;for(let i=0;i<sp.length-1;i++){const a=[lerp(A[0],sp[i][0],u),lerp(A[1],sp[i][1],u)],b=[lerp(A[0],sp[i+1][0],u),lerp(A[1],sp[i+1][1],u)],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2-9*u];if((i*7+k*3+(m>0?1:0))%11===0)continue;W.push([a,mid,b])}}M.lines(c,W,{color:'#f4eefc',w:2.1,a:.62});for(let k=0;k<20;k++){const w=W[(k*5+3)%W.length][1];c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(w[0],w[1],2.4,0,7);c.fill()}
     lit.cut(c,svg('M-178 322 L178 322 C176 384 104 432 0 434 C-104 432 -176 384 -178 322Z'),{color:'gold',to:'gold2',lift:9,rim:2});M.foil(c,-180,322,360,114,{angle:-28,a:.5});lit.cut(c,G.ellipse(0,322,182,30,80),{color:'#ffe08a',to:'#c98e2c',lift:5,rim:1.4});M.hole(c,G.ellipse(0,323,166,22,80),{color:'#7a4c12',to:'#3a2106',depth:9,rough:0});
     lit.cut(c,G.rrect(-12,430,24,16,6),{color:'gold2',lift:4})},{px:0,py:0,lift:26,sh:.8});n.add(body);g.add(n);return n};
 p.left=pan(-1);p.right=pan(1);
 const lab=(n,tx)=>{const q=S.text(tx,{x:0,y:386,size:54,weight:800,color:'#3b2206',to:'#2a1603',lift:0,thick:0,z:2});n.add(q);return q};p.tl=lab(p.left,'Treat');p.tr=lab(p.right,'Wait');
 g.add(p.beam);
 // near corner: an old web, very close
 p.web=free([-120,540,560,1010],c=>{const A=[-60,560],n=8,sp=[];for(let i=0;i<n;i++){const a=(4+i*12.2)*Math.PI/180,L=430+70*Math.sin(i*2.3);sp.push([A[0]+Math.cos(a)*L,A[1]+Math.sin(a)*L*.86])}const W=sp.map(q=>[A,q]);for(let k=1;k<10;k++){const u=k/10+.02;for(let i=0;i<n-1;i++){const a=[lerp(A[0],sp[i][0],u),lerp(A[1],sp[i][1],u)],b=[lerp(A[0],sp[i+1][0],u),lerp(A[1],sp[i+1][1],u)];W.push([a,[(a[0]*.5+b[0]*.5)*.965+A[0]*.035,(a[1]*.5+b[1]*.5)*.965+A[1]*.035],b])}}M.lines(c,W,{color:'#efe8fb',w:2.6,a:.5})},{z:80,lift:3,sh:.4});g.add(p.web);
 g.p=p;return g};
const tb9=B.b9.t0,Kn=scales({order:13});Kn.show(tb9-.45);
{const p=Kn.p,tr=at('b9','treating'),tw=at('b9','waiting');Kn.from(tb9-.42,{y:920},.55,'soft');S.sfx(tb9-.4,'slide',.8);
 p.beam.from(tb9-.3,{rot:5},.9,'spring').to(at('b9','compared'),{rot:-3},.35,'io').to(tr-.05,{rot:-8},.4,'back').to(tw-.05,{rot:8},.5,'io').to(tw+.5,{rot:0},.6,'back');S.sfx(tr,'tick',.6);S.sfx(tw,'tick',.6)}

// ================================================================== L  the same tooth, whole: what decides
const ending=(o={})=>{const g=S.group({order:o.order??0}),p={},X=556,Y=1052,Q=.5,
 CENR='M-168 0 C-160 -140 -138 -330 -96 -520 C-78 -600 -48 -690 -14 -706 C20 -712 52 -640 74 -560 C126 -380 160 -170 172 0 C186 70 226 170 232 300 C236 400 232 470 214 520 C204 548 180 556 140 558 C60 566 -60 564 -150 552 C-200 544 -226 520 -232 470 C-240 380 -222 200 -176 60 C-172 40 -170 20 -168 0Z',
 LATR='M-128 0 C-142 60 -168 150 -172 270 C-174 370 -168 430 -150 462 C-132 488 -90 494 -40 498 C30 504 90 494 126 470 C156 446 168 380 168 300 C168 190 142 80 126 0 C122 -140 108 -330 84 -480 C74 -560 62 -634 36 -646 C8 -654 -26 -600 -48 -510 C-90 -350 -120 -160 -128 0Z',
 CANR='M-156 0 C-176 70 -202 170 -196 290 C-190 390 -120 470 -30 540 C-10 552 14 552 32 538 C110 470 180 400 188 300 C194 180 172 60 154 0 C150 -180 132 -420 100 -640 C84 -740 58 -806 24 -812 C-12 -814 -44 -740 -64 -640 C-106 -430 -146 -190 -156 0Z',
 NB=[[CENR,X-233,Y+3,232,558,0],[LATR,X-438,Y-3,172,498,.14,-1],[LATR,X+209,Y-3,172,498,.04],[CANR,X+398,Y-20,196,540,.18],[CANR,X-622,Y-20,196,540,.4,-1]],put=(d,x,y,m=1)=>G.tf(svg(d),{x,y,sx:Q*m,sy:Q}),HERO=G.tf(svg(T_OUT),{x:X,y:Y,s:Q}),roots=[HERO,...NB.map(([d,x,y,,,,m])=>put(d,x,y,m))],
 necks=[[X-622,-20,78],[X-438,-3,64],[X-233,3,85],[X,0,86],[X+209,-3,64],[X+398,-20,78]],
 crest=x=>{let y=1e9;for(const[cx,dy,w]of necks){const u=(x-cx)/w;y=Math.min(y,Y+dy-40+Math.max(0,Math.abs(u)-.5)**2*40)}return Math.min(y,Y-8)},
 margin=x=>{let y=1e9;for(const[cx,dy,w]of necks){const u=(x-cx)/w;y=Math.min(y,Y+dy-4+Math.max(0,Math.abs(u)-.2)**2*78)}return Math.min(y,Y+82)},wave=(x0,x1,f,d=8)=>{const q=[];for(let x=x0;x<=x1;x+=d)q.push([x,f(x)]);return q};
 // mouth below, marrow above
 p.back=S.paper(G.rect(-160,520,1400,1000),{color:'#240e17',to:'#10060c',lift:0,rim:0,plies:0,grainy:false,rich:false,z:-420,paint:c=>{c.fillStyle=rad(c,X,1230,560,[[0,'rgba(120,40,46,.6)'],[1,'rgba(20,6,12,0)']]);c.fillRect(-160,900,1400,620);const d=c.createLinearGradient(0,520,0,1100);d.addColorStop(0,'#7a3a22');d.addColorStop(1,'#571f1a');c.fillStyle=d;c.fillRect(-160,520,1400,560)}});g.add(p.back);
 const cr=wave(-160,1240,crest),bone=[...[[-160,520],[1240,520]],...cr.slice().reverse()],box=[[[-160,520],[1240,520],[1240,Y],[-160,Y]]],near=(x,y,d)=>roots.some(r=>r[0].some(([a,b],i)=>i%4===0&&Math.hypot(a-x,b-y)<d)),inR=(x,y)=>roots.some(r=>{let k=false;const q=r[0];for(let i=0,j=q.length-1;i<q.length;j=i++){const[a,b]=q[i],[c,d]=q[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k});
 p.deep=S.paper([bone,...M.cells(-140,520,1360,560,44,9,{strut:9,jit:.95}).map(q=>q.q).filter(q=>q.every(([x,y])=>y<crest(x)-22))],{color:'#a06a36',to:'#66401f',lift:12,thick:4,z:-220,rough:.8,plies:0,grainy:false,sh:.7});g.add(warm(p.deep));
 const sock=roots.map(r=>G.smooth(G.offset(r,13)[0].filter((_,i)=>i%5===0))[0].filter(v=>v[1]<Y+20)),FR=M.cells(-140,520,1360,560,62,17,{strut:15,jit:.95,keep:([x,y])=>y<crest(x)-40&&!inR(x,y)&&!near(x,y,46)}).map(q=>q.q);
 p.bone=S.paper([bone,...sock,...FR],{color:'#f0d49a',to:'#cda063',lift:20,thick:7,z:-60,rough:1,plies:0,grainy:false,sh:.8,paint:c=>{const r=rng(5);for(const q of FR)for(const[d,a]of[[6,.42],[12,.24]]){const l=soft(G.offset([q],d)[0],2);M.lines(c,[[...l,l[0]]],{color:'#8a5a26',w:1.5,a});M.lines(c,[[...l,l[0]].map(([x,y])=>[x+1.3,y+1.6])],{color:'#fffaf0',w:1.1,a:a*.9})}
   const L=[];for(let i=0;i<260;i++){const x=-60+r()*1200,y=600+r()*440,a=r()*6.3,l=6+r()*14;L.push([[x,y],[x+Math.cos(a)*l,y+Math.sin(a)*l]])}M.lines(c,L,{color:'#8a5a26',w:1.3,a:.3});
   roots.forEach(q=>{for(const[d,k,w,a]of[[16.5,'#fffbe9',6.5,1],[23,'#b98a4c',1.8,.7]]){let l=G.offset(q,d)[0];const i0=l.findIndex((v,i)=>v[1]>Y&&l[(i+1)%l.length][1]<=Y);l=[...l.slice(i0+1),...l.slice(0,i0+1)].filter(v=>v[1]<Y);M.lines(c,[l],{color:k,w,a})}})}});warm(p.bone);
 // ligament
 p.pdl=S.paper(roots.map(r=>G.offset(r,18)[0].filter(v=>v[1]<Y-26)),{color:'#8c3230',to:'#4a1518',lift:0,rim:0,z:-70,plies:0,grainy:false,paint:c=>{const r=rng(12);for(const q of roots){const o=G.offset(q,15)[0],F=[];for(let i=0;i<q[0].length;i+=2){const j=Math.min(o.length-1,Math.max(0,Math.round(i/q[0].length*o.length+(r()-.5)*4)));F.push([q[0][i],o[j]])}M.lines(c,F,{color:'#ffb79c',w:1.8,a:.55})}}});g.add(p.pdl,p.bone);
 // neighbours: white crowns, closed roots
 p.nb=NB.map(([d,x,y,w,h,sh,m=1])=>{const q=G.tf(svg(d),{sx:m}),n=S.paper(q,{x,y,s:Q,z:-40,color:'#efe8da',to:'#fffefa',tex:.34,lit:.6,lift:26,thick:9,rough:.8,plies:0,rich:false,px:0,py:0,res:.6,paint:c=>{c.fillStyle='#f0cf92';c.fillRect(-260,-840,520,826);const u=c.createLinearGradient(-w*.8,0,w*.8,0);u.addColorStop(0,'rgba(255,244,214,.55)');u.addColorStop(.55,'rgba(255,240,200,0)');u.addColorStop(1,'rgba(120,70,24,.4)');c.fillStyle=u;c.fillRect(-260,-840,520,826);crownPaint(q,{h,w})(c);const L=[];for(let k=1;k<5;k++)L.push(G.offset(q,-k*11)[0].filter(v=>v[1]<-20));L.forEach((l,i)=>M.lines(c,[l],{color:i%2?'#fff6dc':'#9a6a30',w:2.4,a:.35}));shine(c,[[-w*.52,h*.34,w*.1,h*.2,.75,8],[-w*.6,h*.66,w*.055,h*.08,.6,8]])}});n.set(-1,{shade:sh});g.add(n);return n});
 // the hero, cut open to the rings
 p.h=S.group({x:X,y:Y,s:Q});g.add(p.h);p.hero=warm(S.paper(svg(T_OUT),{lift:34,thick:10,rough:.8,plies:0,rich:false,px:0,py:0,res:.8,color:YEL[0],to:YEL[1],z:-6,sh:.8,paint:c=>heroPaint(c,{d:17,fat:1.9,core:'#ff3324',live:true})}));p.h.add(p.hero);
 p.glow=light([-170,-700,180,340],q=>{q.lineCap='round';for(const[w,a,bl,cl]of[[110,.42,30,'255,54,28'],[40,.55,12,'255,90,44']]){blur(q,bl);q.strokeStyle=`rgba(${cl},${a})`;q.lineWidth=w;q.beginPath();q.moveTo(8,-620);q.bezierCurveTo(-4,-300,8,0,2,186);q.stroke()}},{z:0,a:.7});pulse(p.glow,.5,'a');p.h.add(p.glow);
 // gum: a thin band across the necks, opened in front of the hero
 const top=x=>crest(x)-34-5*Math.sin(x/33),gumL=[...wave(-160,X-96,margin),[X-97,Y+30],[X-98,Y-8],[X-104,Y-34],[X-116,Y-48],...wave(-160,X-128,top).reverse()],gumR=[...wave(X+94,1240,margin),...wave(X+124,1240,top).reverse(),[X+112,Y-48],[X+101,Y-34],[X+95,Y-8],[X+94,Y+30]];
 p.gum=S.paper([gumL,gumR],{color:'#e59aa0',to:'#c4606e',lift:16,thick:6,z:4,rough:1,plies:0,sh:.75,paint:c=>{const r=rng(9);for(const[d,cl,a]of[[17,'#eca6aa',.6],[8,'#f8c6c2',.65]]){c.save();c.beginPath();wave(-160,1240,x=>margin(x)-d-3*Math.sin(x/27)).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));wave(-160,1240,x=>margin(x)+20).reverse().forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.shadowColor='rgba(60,8,20,.5)';c.shadowBlur=6;c.shadowOffsetY=-2;c.fillStyle=hexA(cl,a);c.fill();c.restore()}
   for(let i=0;i<900;i++){const x=-160+r()*1400,y=960+r()*150;if(y>margin(x)-16)continue;const q=1+r()*1.5;c.fillStyle='rgba(96,16,34,.28)';c.beginPath();c.ellipse(x,y,q*1.3,q,0,0,7);c.fill();c.fillStyle='rgba(255,220,214,.36)';c.beginPath();c.ellipse(x+1,y+1.4,q,q*.7,0,0,7);c.fill()}}});g.add(p.gum);
 // light, then the dark lower lip close to us
 p.pool=light([-100,500,1180,1500],q=>{q.fillStyle=rad(q,500,860,560,[[0,'rgba(255,220,150,.16)'],[.6,'rgba(255,200,110,.05)'],[1,'rgba(255,200,110,0)']]);q.fillRect(-100,500,1280,1000)},{z:10});g.add(p.pool);
 p.dim=light([-160,500,1240,1500],q=>{q.fillStyle=rad(q,X,960,760,[[0,'rgba(20,8,20,0)'],[.52,'rgba(20,8,20,0)'],[1,'rgba(14,6,20,.72)']]);q.fillRect(-160,500,1400,1000)},{z:12,blend:'source-over'});g.add(p.dim);
 const lo=G.smooth([[-200,1190],[-70,1262],[110,1330],[320,1368],[556,1378],[800,1368],[1000,1330],[1150,1262],[1280,1190]],false)[0];
 p.lip=S.paper([[...lo,[1300,1640],[-220,1640]]],{color:'#5d1b2c',to:'#260b16',lift:30,thick:9,z:70,rough:1.6,plies:0,sh:.85,paint:c=>{const r=rng(8);for(const[d,cl]of[[30,'#7c2a3b'],[70,'#6a2132']]){const l=lo.map(([x,y])=>[x,y+d+7*Math.sin(x/70+d)]);M.cut(c,[[...l,[1300,1700],[-220,1700]]],{color:cl,to:mix(cl,'#1c0a14',.45),lift:7,rim:1,tex:.5,rough:1.4})}const F=[];for(let i=0;i<110;i++){const k=Math.floor(r()*(lo.length-1)),[x,y]=lo[k],l=30+r()*90,dx=(x-540)*.1;F.push([[x,y+8+r()*16],[x+dx*.5,y+l*.5],[x+dx,y+l]])}M.lines(c,F.slice(0,60),{color:'#260a14',w:7,a:.26,taper:true});M.lines(c,F.slice(0,60).map(q=>q.map(([x,y])=>[x+5,y+2])),{color:'#d98890',w:5,a:.09,taper:true})}});g.add(p.lip);
 // recall films: the same tooth, the same quiet apex, again and again
 p.films=[0,1,2].map(i=>{const n=free([-96,-128,96,128],c=>{lit.cut(c,G.rrect(-90,-120,180,240,14),{color:'#f6ecd2',to:'#d9c79c',lift:0,rim:1.6});M.hole(c,G.rrect(-78,-108,156,216,8),{color:'#17283c',to:'#0a1524',depth:7,rough:.3,sh:.7,paint:q=>{const r=rng(31+i);M.lines(q,Array.from({length:150},()=>{const x=-78+r()*156,y=-108+r()*216,a=r()*6.3,l=6+r()*10;return[[x,y],[x+Math.cos(a)*l,y+Math.sin(a)*l]]}),{color:'#6f93aa',w:1.3,a:.5});
     for(const[m,dx]of[[-1,-86],[1,80]])M.cut(q,G.tf(svg(m<0?CENR:LATR),{x:dx+i*2,y:62,s:.19}),{color:'#a9c3cf',to:'#64879b',lift:3,rim:.7,tex:.3});
     const T=G.tf(svg(T_OUT),{x:i*2-2,y:60,s:.2,rot:i-1});M.lines(q,G.offset(T,5).map(v=>[...v,v[0]]),{color:'#eef8fb',w:2,a:.9});M.cut(q,T,{color:'#eff6f7',to:'#a3bdca',lift:4,rim:1,tex:.3});M.lines(q,G.offset(T,-6).map(v=>[...v,v[0]]),{color:'#ffffff',w:2,a:.5})}});M.foil(c,-78,-108,156,216,{a:.12})},{x:[128,196,268][i],y:[820,806,824][i],rot:[-15,-3,9][i],z:46+i*8,lift:22,sh:.8});g.add(n);return n});
 g.p=p;p.X=X;p.Y=Y;p.Q=Q;return g};
const Ln=ending({order:12});Ln.show(at('b9','keep')-.6);Ln.px=556;Ln.py=1300;Ln.to(at('b9','keep')-.6,{s:1.24},0).to(at('b9','keep')-.1,{s:1},1.25,'io');Kn.exit(at('b9','keep')-.22,{y:980},.5,'in');S.sfx(at('b9','keep')-.2,'slide',.7);
{const p=Ln.p,tr=at('b9','recalls'),ts=at('b9','symptoms'),ta=at('b9','apex'),tn=at('b9','not'),tc=at('b9','color');
 p.films.forEach((n,i)=>{const t=tr-.3+i*.27;n.from(t,{x:-260,y:'-=120',rot:-60},.42,'soft');S.sfx(t+.1,'flip',.6)});
 // the ring that finds the apex
 const ax=p.X+8*p.Q,ay=p.Y-700*p.Q;p.ring=S.paper(G.add(G.ellipse(0,0,86,86,90),G.ellipse(0,0,66,66,90)),{x:ax,y:ay,z:34,color:'#ffcb45',to:'#d08a18',lift:26,thick:7,plies:0,rough:.4,sh:.95,rim:1.8,paint:c=>{M.foil(c,-90,-90,180,180,{a:.7});for(const[R,k,w,a]of[[84,'#8a5208',2.4,.7],[76,'#fff3c2',2.2,.8],[69,'#7a4608',2.6,.75]])M.lines(c,[[...G.ellipse(0,0,R,R,90)[0],[R,0]]],{color:k,w,a})}});p.ring.from(ta-.2,{s:3.4,a:0},.42,'soft');Ln.add(p.ring);S.sfx(ta,'tap',.8);
 p.halo=light([ax-150,ay-150,ax+150,ay+150],q=>{q.fillStyle=rad(q,ax,ay,140,[[0,'rgba(255,226,150,.12)'],[.42,'rgba(255,210,110,.16)'],[.6,'rgba(255,190,80,.42)'],[1,'rgba(255,180,70,0)']]);q.fillRect(ax-150,ay-150,300,300)},{z:20,a:0});p.halo.to(ta,{a:1},.4,'out');Ln.add(p.halo);
 const tag=(tx,x,y,t,o={})=>{const n=S.tag(tx,{x,y,size:44,z:62,lift:14,...o});n.from(t,{s:.5,a:0},.34,'back');Ln.add(n);return n};
 p.tA=tag('Apex',ax+196,ay+4,ta+.02,{color:'gold'});p.tS=tag('Symptoms',250,1232,ts-.02,{color:'cream'});S.sfx(ts,'tap',.7);
 // shade guide: held to the crown, then turned away
 p.sg=S.group({x:1006,y:1338,z:58});const tabs=['#fbf0cf','#ffe08c','#f6b93a'];p.shade=free([-330,-330,120,120],c=>{lit.cut(c,G.rrect(-300,-34,400,30,12),{color:'steel',lift:10,rim:1.6});tabs.forEach((k,i)=>{const x=-248+i*104;lit.cut(c,G.rrect(x-9,-96,18,70,5),{color:'steel',lift:5,cyl:'x'});const T=G.tf(svg('M-40 0 C-52 -40 -56 -110 -50 -160 C-46 -186 -28 -196 0 -196 C28 -196 46 -186 50 -160 C56 -110 52 -40 40 0 C24 14 -24 14 -40 0Z'),{x,y:-92,s:.92});lit.cut(c,T,{color:k,to:mix(k,'#8a5a1c',.3),lift:11,rim:1.6});M.lines(c,G.offset(T,-7).map(v=>[...v,v[0]]),{color:'#ffffff',w:2,a:.45});shine(c,[[x-26,-190,6,26,.7,4]])})},{px:0,py:0,lift:24,sh:.8});p.sg.add(p.shade);Ln.add(p.sg);
 p.sg.from(at('b9','decide')-1.5,{x:1500,rot:24},.6,'soft').to(tn,{rot:58,x:1560,y:1560},.6,'in');S.sfx(tn,'whoosh',.6);
 p.tC=tag('Color',868,1240,tn+.1,{color:'cream'});p.tC.to(tc+.1,{shade:.22},.3,'io');p.x=S.dyn((c,t)=>{const u=clamp((t-tc+.05)/.25);if(u<=0)return;c.lineCap='round';for(const[w,k,d]of[[8,'rgba(40,6,10,.35)',3],[6.5,'#e0342c',0]]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(-90,26+d);c.lineTo(-90+180*u,26-52*u+d);c.stroke()}},{x:868,y:1240,z:63});Ln.add(p.x);S.sfx(tc-.05,'snip',.7)}

// ================================================================== headlines
S.script.cover_headline='Yellow. \u2009Closed. Probably alive.';
S.headline('b1',{text:'Yellow. \u2009Closed.\nProbably alive.',sub:'Treat it or watch it?'});
S.headline('b3',{text:'Pulp canal\nobliteration'});S.headline('b6',{text:'Another series\ndisagrees'});
S.headline('b7',{text:'No response?\nCheck the apex.'});S.headline('b8',{text:'Two \u2009reasons\nto treat'});
S.headline('b9',{text:'Watch. Recall.\nRecheck the apex.'});
S.coverAt=at('b1','alive')+.14;S.coverCam={s:1.03,x:0,y:78};
};
