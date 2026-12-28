// Apical patency. Hero: an upper root standing tip up like a chimney, with a slim file climbing its canal.
// Rule for the whole video: what comes out of the tip is the argument. Red halo = pain, dark specks = debris,
// dark hollow = lesion, gold ring = the foramen, and the ring never changes size.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,rng})=>{
 const at=(b,w,n)=>S.at(b,w,n),B=S.B;
 S.world('house');S.dust({n:12});
 S.headline('b1',{sub:'A small file, just through',text:'Patency:\nhelp or harm?'});

 // ================= shapes. Tooth coordinates: foramen at 0,0, root runs DOWN, gum line 500, biting edge 880 =================
 const CEJ=500,side=(p)=>G.smooth([...p.map(([y,w])=>[w,y]),...[...p].reverse().map(([y,w])=>[-w,y])]);
 const OUT=[[-3,17],[10,42],[46,74],[120,104],[240,127],[370,142],[480,149],[545,166],[640,186],[740,186],[815,170],[866,132],[880,70]];
 const DEN=[[8,15],[22,36],[58,62],[128,90],[244,112],[370,126],[480,134],[560,138],[650,140],[730,128],[790,100],[812,50]];
 const CAN=[[-7,17],[6,15],[34,11.5],[80,17],[200,23],[340,29],[470,35],[540,46],[620,56],[720,56],[800,60],[893,68]];
 const outer=side(OUT),dentin=side(DEN),canal=side(CAN),sock=side([[-26,20],[-14,48],[26,86],[110,118],[240,140],[370,155],[470,161],[500,160]]);
 const bakes={},one=(key,n)=>{if(bakes[key])n.bake=bakes[key];else bakes[key]=n.bake;return n}; // identical sheets share one bake
 const tooth=(o={})=>{const g=S.group({x:o.x||0,y:o.y||0,s:o.s||1,rot:o.rot||0}),res=o.res||1.2,p=g.parts={},K0='t'+res+(o.whole?'w':'');
  p.outer=S.paper(outer,{color:'enamel',to:mix('enamel','dentin',.2),lift:14,thick:4,res,seed:21,paint:c=>{const q=c.createLinearGradient(-150,0,150,0);q.addColorStop(0,mix('dentin','marrow',.30));q.addColorStop(1,mix('dentin','marrow',.62));c.fillStyle=q;c.beginPath();c.moveTo(-260,CEJ+18);c.quadraticCurveTo(0,CEJ-46,260,CEJ+18);c.lineTo(260,-40);c.lineTo(-260,-40);c.fill();
   if(o.whole){c.strokeStyle='rgba(120,82,40,.20)';c.lineWidth=5;for(let i=0;i<7;i++){c.beginPath();c.moveTo(-90+i*30,90+Math.abs(i-3)*40);c.quadraticCurveTo(-96+i*31,260,-100+i*33,430);c.stroke()}}}});one(K0+'o',p.outer);g.add(p.outer);
  if(!o.whole){p.dentin=S.paper(dentin,{color:'dentin',to:mix('dentin','marrow',.22),lift:2,thick:0,rim:-1,res,seed:22,paint:c=>{c.lineWidth=2.2;c.strokeStyle='rgba(150,104,52,.17)';for(let y=30;y<790;y+=21)for(const d of[-1,1]){c.beginPath();c.moveTo(d*12,y+26);c.quadraticCurveTo(d*70,y+2,d*150,y-22);c.stroke()}}});
   p.canal=S.paper(canal,{color:o.canal||'pdl',to:mix(o.canal||'pdl','ink',.35),lift:0,thick:0,rim:-1,res,seed:23,rough:.8});one(K0+'d',p.dentin);one(K0+'c',p.canal);g.add(p.dentin,p.canal)}
  return g};
 // steel hand file, tip at 0,0 pointing up; w = tip width. The first one is a size 10 to scale with the foramen (0.10 against about 0.25 mm)
 const file=(w=13,o={})=>{const L=o.len||1250,k=.0215,tl=Math.max(20,w*.95),wd=y=>y<tl?lerp(w*.16,w+tl*k,Math.pow(y/tl,.8)):w+y*k,n=[0,tl*.35,tl*.7,tl];for(let y=tl+25;y<L;y+=25)n.push(y);n.push(L);const a=n.map(y=>[wd(y)/2,y]),b=n.map(y=>[-wd(y)/2,y]).reverse(),P=o.pitch||w*1.7;
  return one('f'+w+'_'+L+'_'+(o.res||1.6),S.paper([[...a,...b]],{color:o.color||'#eef3f8',to:o.to||'#c3d0de',gx:1,lift:o.lift||7,thick:1.5,rough:.25,rim:.5,res:o.res||1.6,px:0,py:0,seed:31,paint:c=>{for(let y=tl*.5;y<930;y+=P){const h=(w+y*k)/2+2;c.fillStyle='rgba(72,96,132,.72)';c.beginPath();c.moveTo(-h,y+P*.62);c.lineTo(h,y);c.lineTo(h,y+P*.36);c.lineTo(-h,y+P*.98);c.fill()}},...o.o}))};
 const ring=()=>S.paper(G.add(G.ellipse(0,0,48),G.ellipse(0,0,37)),{color:'gold',to:'gold2',lift:9,thick:3,rough:.3,res:2,px:0,py:0});
 // pain: a red halo in layers round the tip, with a slow throb. halo.k is animated with .to(t,{s})
 const halo=(seed=5)=>{const g=S.group({y:-6}),L=[[152,'#e58b78',.85],[116,'#e0655f',.95],[82,'#cf3f45',1]];g.pale=[[150,'#ecbda4'],[112,'#eeaa98'],[72,'#ea9388']].map(([r,c],i)=>{const q=S.paper(G.blob(0,0,r,r*.95,{seed:seed+i,amp:.10}),{color:c,to:mix(c,'bone',.25),a:0,lift:0,shadow:0,thick:0,rim:.5,rough:2.2,res:1.4,px:0,py:0}).sway({rot:7,period:4+i,phase:i*.3});g.add(one('hp'+seed+i,q));return q});g.lay=L.map(([r,c,a],i)=>{const q=S.paper(G.blob(0,0,r,r*.95,{seed:seed+i,amp:.10}),{color:c,to:mix(c,'pulp',.35),a,lift:i?2:3,thick:0,rim:.5,rough:2.2,res:1.4,px:0,py:0}).sway({rot:7,period:4+i,phase:i*.3});g.add(one('h'+seed+i,q));return q});
  g.throb=S.dyn((c,t)=>{for(let i=0;i<2;i++){const u=((t/1.5+i*.5)%1+1)%1,r=lerp(96,205,E.out(u));c.beginPath();for(let a=0;a<=72;a++){const q=a/72*6.2832,R=r+4*Math.sin(q*9+i);c.lineTo(Math.cos(q)*R,Math.sin(q)*R)}c.closePath();c.lineWidth=lerp(11,2,u);c.strokeStyle=`rgba(214,52,58,${(.62*(1-u)*Math.min(1,u*6)).toFixed(3)})`;c.stroke()}});g.add(g.throb);return g};
 // sheet of upper jaw bone round one or more roots at X offsets, gum margin along the bottom. k = tooth scale
 const jaw=(xs,k,x0,x1,seed=3)=>{const r=rng(seed),y1=(CEJ-46)*k,y0=-560,sp=[];for(let i=0;i<Math.round((x1-x0)*(y1-y0)/3300);i++)sp.push([lerp(x0,x1,r()),lerp(y0,y1-10,r()),6+r()*15,r()]);
  const bone=S.paper(G.rect(x0,y0,x1-x0,y1-y0+30),{color:'bone',to:mix('bone','marrow',.28),lift:14,thick:4,res:1.1,seed:41,paint:c=>{for(const[X,Y,R,q]of sp){c.fillStyle=q>.5?'rgba(168,122,66,.80)':'rgba(190,146,86,.70)';c.beginPath();c.ellipse(X,Y,R*(.8+q*.8),R*(1.1-q*.45),q*3,0,7);c.fill();c.fillStyle='rgba(112,74,36,.36)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+q*.5),R*.42,q*3,0,7);c.fill()}
   for(const X of xs){c.save();c.translate(X,0);c.scale(k,k);c.beginPath();sock[0].forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.lineJoin='round';c.lineWidth=46;c.strokeStyle='rgba(238,212,160,.55)';c.stroke();c.lineWidth=24;c.strokeStyle='#f0dcae';c.stroke();c.restore()}}});
  const socks=xs.map(X=>S.paper(G.tf(sock,{x:X,s:k}),{color:'pdl',lift:0,thick:0,rim:0,rough:.8,shadow:0,res:1.2}));
  const mg=X=>{let d=1e9;for(const q of xs)d=Math.min(d,Math.abs(X-q));const u=clamp((d-120*k)/(130*k));return(CEJ-6+88*(u*u*(3-2*u)))*k},p=[];for(let X=x0;X<=x1;X+=12)p.push([X,mg(X)]);for(let X=x1;X>=x0;X-=12)p.push([X,(CEJ-78+9*Math.sin(X/47))*k]);
  const gum=S.paper([p],{color:'gum',to:mix('gum','pulp',.25),lift:10,thick:4,res:1.1,seed:43});return{bone,socks,gum}};
 const spark=(t,x,y,o={})=>S.dyn((c,q)=>{const u=clamp((q-t)/.5);if(u<=0||u>=1)return;c.beginPath();c.arc(0,0,lerp(o.r0||46,o.r1||120,E.out(u)),0,7);c.lineWidth=lerp(10,1,u);c.strokeStyle=o.c||'rgba(244,193,78,.9)';c.globalAlpha*=1-u;c.stroke()},{x,y,order:62});
 const tag=(s,o)=>S.tag(s,{order:60,size:38,...o});
 // gold label with a thin line to its target
 const note=(s,{x,y,tx,ty,t0,t1,color='gold',size=38,r=0,...o})=>{const g=S.group({order:61}),ln=S.dyn((c,t)=>{const p=E.out(clamp((t-t0-.12)/.35));c.strokeStyle=PAL[color]||color;c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(lerp(x,tx,p),lerp(y,ty,p));c.stroke();if(p>.9){c.fillStyle=PAL[color]||color;c.beginPath();c.arc(tx,ty,9,0,7);c.fill()}}),tg=S.tag(s,{x,y,size,color,...o});g.add(ln,tg);ln.show(t0);tg.from(t0,{s:.5,a:0},.35,'back');S.sfx(t0,'pop',.4);if(t1)g.exit(t1,{a:0},.22);return g};
 // small root for the fields: rounded tip up, about 44 x 60, foramen at 0,-30
 const ICON=G.svg('M0 -34 C5 -34 7 -27 8.6 -17 C9.8 -9 10.4 -4 10.6 0 C12.5 6 17.4 13 17.8 23 C18 31 16 34 11 34 C4 33 -4 33 -11 34 C-16 34 -18 31 -17.8 23 C-17.4 13 -12.5 6 -10.6 0 C-10.4 -4 -9.8 -9 -8.6 -17 C-7 -27 -5 -34 0 -34Z').map(p=>p.map(([x,y])=>[x*1.24,y])),mk=(color,to,o={})=>S.paper(ICON,{color,to,lift:5,thick:2,rough:.4,res:o.res||2,px:0,py:0,paint:c=>{c.fillStyle=o.crown||'#ffe39a';c.beginPath();c.moveTo(-40,8);c.quadraticCurveTo(0,-8,40,8);c.lineTo(40,40);c.lineTo(-40,40);c.fill();c.fillStyle='rgba(46,24,16,.78)';c.beginPath();c.moveTo(-2.4,-33);c.lineTo(2.4,-33);c.lineTo(4.4,6);c.quadraticCurveTo(5,17,0,18);c.quadraticCurveTo(-5,17,-4.4,6);c.fill()}});
 const TIP=[[[0,-51],[3.2,-44],[3.8,16],[-3.8,16],[-3.2,-44]]];
 const share={};const clone=(key,make)=>{const n=make();if(share[key])n.bake=share[key];else share[key]=n.bake;return n};
 const icon=(x,y,s,kind)=>{const g=S.group({x,y,s});g.add(clone(kind,()=>kind==='gold'?mk('#f4c14e','#d99a1f'):mk('#7f9ac2','#5676a6',{crown:'#a9bddb'})));return g};
 const tipOf=()=>clone('tip',()=>S.paper(TIP,{color:'#fffdf6',to:'#dfe7ef',lift:3,thick:1,rough:.2,res:2,px:0,py:0}));

 // ================= SET A: the giant root in its bone. Used in b1, b2, b3 (macro) and b10 =================
 const AY=772,A=S.group({x:540,y:AY,order:10}),ja=jaw([-486,0,486],1,-660,660,3);
 const nb=[-486,486].map(X=>tooth({x:X,y:X<0?26:-18,whole:true}));
 const hA=halo(5),tA=tooth({res:2}),fA=file(13,{res:2}),rA=ring();
 const world=S.group({});world.add(ja.bone,ja.socks[0],ja.socks[2]);const front=S.group({});front.add(ja.gum,...nb);
 A.add(world,hA,ja.socks[1],front,tA,fA,rA);
 // ---------- b1
 A.from(-.7,{y:'+=120',s:.94},1.2,'soft');
 const thr=at('b1','through'),less=at('b1','less');
 fA.set(-2,{y:300});fA.to(-.5,{y:96},thr-.1+.5,'sine').to(thr-.1,{y:-66},.5,'soft').sfx(thr-.1,'slide',.7);
 rA.from(at('b1','foramen')-.08,{s:2.6,a:0},.4,'back').sfx(at('b1','foramen')-.05,'tick',.8);spark(at('b1','foramen')+.18,540,AY);
 const pu=at('b1','purpose');fA.to(pu-.05,{y:-14},.28,'io').to(pu+.25,{y:-66},.42,'back');
 hA.sway({x:0,y:0,rot:0});hA.from(-.6,{s:.7},.9,'soft');
 const cool=(h,t,s,d=.8)=>{h.to(t,{s},d,'io');h.pale.forEach(q=>q.set(t,{a:1}));h.lay.forEach((q,i)=>q.to(t+.1,{a:0},d*.8,'io'));h.throb.to(t,{a:0},d*.6)};
 cool(hA,less-.1,.66,.9);S.sfx(less-.1,'drop',.5);
 S.cam.to(-.5,{s:1.07,x:0,y:-26},B.b1.t1+.4,'sine');
 // ---------- b2: push in on the ring, then the field of 100
 S.cam.to(B.b2.t0-.1,{s:1.3,y:-172},1.1,'io');
 const sm=at('b2','small'),mo=at('b2','most');
 note('size 10 file',{x:806,y:650,tx:552,ty:AY-40,t0:sm-.08,t1:mo-.2,color:'purple',size:36});
 fA.to(sm-.05,{y:-30},.25,'io').to(sm+.22,{y:-66},.4,'back');
 S.cam.to(mo-.12,{s:1,x:0,y:0},.7,'io');
 const FS=.84,gx=i=>84+i*61,gy=j=>672+j*66.5,CI=4,CJ=4; // cell the hero becomes
 for(const n of[world,front,ja.socks[1]])n.to(mo-.12,{a:0},.42,'out');hA.to(mo-.2,{a:0},.25);
 A.to(mo-.12,{s:.068,x:gx(CI),y:gy(CJ)-28},.72,'io').to(mo+.55,{a:0},.12);fA.to(mo+.02,{a:0},.2);S.sfx(mo-.12,'whoosh',.6);
 const field=S.group({order:12}),cells=[],lit0=at('b2','schools')-.05,lit1=at('b2','teach')-.05;
 for(let k=0;k<100;k++){const i=k%10,j=Math.floor(k/10),x=gx(i),y=gy(j),d=Math.hypot(i-CI,j-CJ),a=icon(x,y,FS,'steel'),t=mo+.12+d*.05;a.from(i===CI&&j===CJ?mo+.5:t,{s:0,y:'+=26'},.38,'back');field.add(a);cells.push(a);
  if(k<73){const g=S.group({x,y,s:FS}),q=tipOf(),u=lit0+k/72*(lit1-lit0);g.add(q,clone('gold',()=>mk('#f4c14e','#d99a1f')));g.from(u,{s:.35},.34,'back');q.set(-1,{y:26}).to(u+.08,{y:0},.34,'back');field.add(g);a.t1=u+.12;cells.push(g)}}
 for(let q=0;q<5;q++)S.sfx(lerp(lit0,lit1,q/4),'tick',.3);
 const n73=S.counter({x:872,y:856,size:158,suffix:'%',color:'yellow',order:20});n73.from(lit0-.12,{s:.6,a:0},.3,'back');n73.to(lit0,{v:73},lit1-lit0,'lin');
 const l73=S.text('of 46 US schools\nthat replied',{x:872,y:990,size:40,weight:600,lh:1.18,order:20,color:'enamel'}).from(at('b2','survey')-.1,{a:0,y:'+=24'},.4,'soft');
 // ---------- b3: the field folds back into one root, seen very close
 const b3=B.b3.t0,push=at('b3','pushing'),lab=at('b3','lab');
 cells.forEach((n,k)=>{const t=b3-.42+(k*7%23)/23*.18;n.to(t,{s:0,x:gx(CI),y:gy(CJ)},.34,'in');n.t1=Math.min(n.t1,t+.35)});
 n73.exit(b3-.4,{a:0,x:'+=60'},.25);l73.exit(b3-.4,{a:0,x:'+=60'},.25);
 A.set(b3-.16,{a:1,x:gx(CI),y:gy(CJ),s:.12}).to(b3-.14,{s:2.15,x:540,y:968},.62,'soft');rA.set(b3-.3,{a:0});fA.set(b3-.3,{y:150,a:1});
 for(const n of[world,front,ja.socks[1]])n.to(b3+.02,{a:1},.3,'out');S.sfx(b3-.14,'whoosh',.5);
 // debris: packed ahead of the file, then puffed out of the tip
 const rd=rng(12),crumbs=[];for(let i=0;i<17;i++){const x0=(rd()-.5)*(i<9?20:26),y0=14+i*7.5,a=(-90+(i%2?1:-1)*(8+rd()*66))*Math.PI/180,d=52+rd()*46,sz=4+rd()*6.5,c=S.paper(G.blob(0,0,sz*1.15,sz,{seed:i+3,amp:.42}),{x:x0,y:y0,color:['#2a1710','#5a3420','#a3763c','#3a2016'][i%4],lift:4,thick:1,rough:.3,res:3,px:0,py:0});
  A.kids.splice(A.kids.indexOf(rA),0,(A.add(c),A.kids.pop()));const t=push+i*.028;c.from(b3-.1,{a:0},.2).to(t,{x:x0*.4,y:-12},.2,'in').to(t+.2,{x:Math.cos(a)*d*1.05,y:-14+Math.sin(a)*d,rot:rd()*300-150},.75,'expo').sway({x:1.6,y:2.4,rot:9,period:2.2+rd(),phase:rd()});crumbs.push(c)}
 fA.to(b3+.1,{y:104},push-b3-.2,'sine').to(push-.05,{y:-46},.55,'soft').sfx(push,'whoosh',.8);S.sfx(push+.12,'pop',.5);
 // ---------- lab balance: two extracted teeth, tip down through a stopper, their debris caught in the vial below
 const bx=540,by=672,arm=290,TY=374,bal=S.group({x:bx,y:0,order:14}),labT=lab-.1;
 const post=S.paper(`M-15 ${by-30} L15 ${by-30} L22 1262 L-22 1262Z`,{color:'gold',to:'gold2',lift:16}),base=S.paper('M-168 1322 L-162 1264 C-156 1238 -70 1236 0 1236 C70 1236 156 1238 162 1264 L168 1322Z',{color:'gold',to:'gold2',lift:18,thick:5,paint:c=>{c.fillStyle=PAL.night;c.textAlign='center';c.font='38px Int700';c.fillText('extracted teeth',0,1297)}});
 const beam=S.paper(`M${-arm-16} -10 C-150 -34 150 -34 ${arm+16} -10 L${arm+16} 10 C150 -8 -150 -8 ${-arm-16} 10Z`,{y:by,color:'gold',lift:18,thick:4,px:0,py:0}),knob=S.paper(G.ellipse(0,by-6,28),{color:'cream',lift:14});
 const pan=(d,label)=>{const g=S.group({x:d*arm,y:by}),cord=S.paper(G.svg('M-4 0 L4 0 L134 482 L125 484 L0 18 L-125 484 L-134 482Z'),{color:'#d8c79c',lift:8,thick:1}),plate=S.paper('M-156 480 L156 480 C146 514 100 526 0 526 C-100 526 -146 514 -156 480Z',{color:'blue2',to:'blue',lift:16,thick:5});
  const V='M-92 246 L-92 426 C-92 466 -68 480 -38 480 L38 480 C68 480 92 466 92 426 L92 246Z',back=S.paper(V,{color:'#20355c',to:'#152542',lift:10,thick:2}),tt=tooth({x:0,y:TY,s:.29,rot:180,res:.8}),ff=file(16,{res:1.2,len:1010,pitch:30});ff.k.y=[{t:-1e9,d:0,a:d<0?-34:60,b:d<0?-34:60,e:E.lin}];const hd2=S.paper(G.rrect(-34,960,68,150,20),{color:'purple',lift:8,thick:4,res:1,px:0,py:0,paint:c=>{c.strokeStyle='rgba(20,24,60,.4)';c.lineWidth=7;for(let k=0;k<4;k++){c.beginPath();c.moveTo(-40,990+k*28);c.lineTo(40,990+k*28);c.stroke()}}});hd2.k.y=[{t:-1e9,d:0,a:d<0?-34:60,b:d<0?-34:60,e:E.lin}];tt.add(ff,hd2);
  const stop=S.paper(G.rrect(-102,214,204,46,12),{color:'orange',to:'#c56f2c',lift:8,thick:4}),glass=S.paper(V,{color:'#cfe3fb',a:.20,lift:0,thick:0,shadow:0,tex:.2,paint:c=>{c.fillStyle='rgba(255,255,255,.75)';c.fillRect(-72,270,12,140)}});
  g.add(cord,plate,back);const r=rng(d<0?7:9);g.sp0=[];for(let i=0;i<16;i++){const X=(r()-.5)*(i<9?124:64),H=i<9?466-r()*5:452-r()*7,q=S.paper(G.blob(0,0,8+r()*5,6.5+r()*4,{seed:i+2,amp:.4}),{x:X,y:H,color:['#d9a45a','#8a5a30','#c98d49'][i%3],lift:2,thick:1,res:2,px:0,py:0});q.from(labT+.6+i*.07,{x:X*.12,y:TY+10},.34,'in');g.add(q)}
  g.add(tt,stop,glass);g.tooth=tt;g.add(S.tag(label,{x:0,y:572,size:36,color:d<0?'gold':'steel',lift:7}));return g};
 const pL=pan(-1,'patency'),pR=pan(1,'no patency');bal.add(post,base,beam,pL,pR,knob);bal.from(labT-.12,{y:'+=820'},.6,'soft').sfx(labT-.1,'slide',.6);
 const tilt=(t,deg,d,e='sine')=>{const r=deg*Math.PI/180;beam.to(t,{rot:deg},d,e);pL.to(t,{x:-arm*Math.cos(r),y:by-arm*Math.sin(r)},d,e);pR.to(t,{x:arm*Math.cos(r),y:by+arm*Math.sin(r)},d,e)};
 {const s1=at('b3','studies'),s2=at('b3','settled'),en=B.b4.t0;tilt(s1+.05,-6,.55);tilt(s1+.6,6.5,.7);let t=s1+1.3,d=-5.5;while(t<en+.6){tilt(t,d,.72);d*=-.92;t+=.72}S.sfx(s1+.05,'tick',.6);S.sfx(s1+.6,'tick',.6);S.sfx(s2,'tick',.6)}
 // the hero shrinks, turns over and becomes the tooth in the left vial
 for(const n of[world,front,ja.socks[1]])n.to(labT-.2,{a:0},.3,'out');crumbs.forEach((c,i)=>c.exit(labT-.2,{a:0},.3));
 A.to(labT-.18,{s:.29,rot:180,x:bx-arm,y:by+TY},.62,'io');A.to(labT+.44,{a:0},.06);pL.tooth.show(labT+.42);
 pR.tooth.from(labT+.16,{y:'-=420'},.5,'soft');
 bal.exit(B.b4.t0-.3,{y:'+=900'},.5,'in');

 // ================= SET B: twins in one jaw. Origin = left foramen =================
 const TS=.84,DX=650,C=S.group({x:215,y:872,order:16}),jb=jaw([0,DX],TS,-330,1000,8),twin=[0,DX].map(X=>tooth({x:X,s:TS,res:1.7})),hB=[halo(5),halo(11)],fB=[file(13,{res:1.7}),file(13,{res:1.7})],rB=[ring(),ring()],bBone=S.group({});
 const pre=S.group({}),tw=twin.map((q,i)=>{const h=S.group({x:i*DX,s:TS});h.add(hB[i]);const g=S.group({x:i*DX,s:TS});g.add(fB[i],rB[i]);return{h,g}});
 const les=S.group({y:-46});C.add(jb.bone,les,tw[0].h,tw[1].h,...jb.socks,jb.gum,twin[0],tw[0].g,twin[1],tw[1].g);
 const b4=B.b4.t0,ran=at('b4','randomized'),fl=at('b4','less'),day=at('b4','day'),two=at('b4','two');
 C.from(b4-.16,{y:'+=860'},.72,'soft').sfx(b4-.12,'whoosh',.5);
 fB[0].set(-1,{y:330}).to(at('b4','2024'),{y:-58},.7,'soft');fB[1].set(-1,{y:330}).to(at('b4','2024')+.1,{y:74},.7,'soft');S.sfx(at('b4','2024'),'slide',.6);
 rB.forEach((r,i)=>r.from(at('b4','2024')+.45+i*.1,{s:2.2,a:0},.35,'back'));
 const tp=tag('patency',{x:215,y:690}).from(at('b4','review')-.05,{s:.5,a:0},.35,'back'),tn=tag('no patency',{x:865,y:690,color:'steel'}).from(at('b4','review')+.08,{s:.5,a:0},.35,'back');
 hB.forEach((h,i)=>{h.from(ran-.05+i*.08,{s:0},.7,'spring')});S.sfx(ran-.05,'pop',.6);
 cool(hB[0],fl-.1,.62,.7);S.sfx(fl-.1,'drop',.6);
 const orA=S.group({x:540,y:752,order:58}),orT=S.text('OR 0.59',{size:92,color:'yellow'}),orP=S.paper(G.rrect(-182,-68,364,186,26),{color:'#1b2030',to:'#17223a',lift:18,thick:3,rough:.4,px:0,py:0});orA.add(orP,orT,S.text('pain at 24 hours',{y:74,size:38,weight:600,color:'enamel'}));orA.from(fl+.1,{s:.6,a:0},.4,'back');
 const cal=K.calendar(S,{x:540,y:1066,s:.60,label:'0',sub:'DAY'});cal.o.order=30;cal.from(at('b4','trials')-.05,{y:'+=420',rot:9},.6,'soft').sway({rot:1.2,period:5});
 cal.page(day-.12,'1');cal.page(two-.12,'2');cal.page(two+.42,'3–7',undefined,.36);
 cool(hB[1],two+.42,.62,.55);
 S.cam.to(b4+.3,{s:1.03,y:-6},3,'sine');
 // ---------- b5: the opposite result
 const b5=B.b5.t0,no=at('b5','not'),mr=at('b5','more'),wk=at('b5','week');
 orA.exit(b5-.3,{a:0,y:'-=60'},.28);
 cal.to(b5-.05,{y:1140,s:.52},.5,'io');cal.page(at('b5','one')-.05,'1',undefined,.36);cal.page(wk-.12,'7');
 const slip=(x,y,n,yr,nn,t,ph)=>{const Y=y-560,g=S.group({x,y:560,order:31}),c=S.paper(G.rect(-3,-60,6,Y+60),{color:'#d8c79c',lift:6,thick:1,rough:.3}),p=S.paper(G.rect(-98,Y,196,158),{color:'cream',to:'#e9dcbd',lift:16,thick:3,rough:1.6,res:1.6,paint:q=>{q.textAlign='center';q.fillStyle=PAL.navy;q.font='38px Int700';q.fillText(n,0,Y+54);q.fillStyle=PAL.blue;q.font='36px Int700';q.fillText(yr,0,Y+94);q.fillStyle=PAL.navy;q.font='34px Int600';q.fillText(nn,0,Y+134)}}),k=S.paper(G.ellipse(0,Y,10),{color:'gold',lift:4,thick:2});g.add(c,p,k);g.from(t,{y:'-=460',rot:ph>0?16:-16},.9,'spring').sway({rot:2.2,period:3.6,phase:ph}).sfx(t,'slide',.5);return g};
 const sl=[slip(444,684,'Shubham','2021','160 people',no-.05,.2),slip(650,826,'Akbar','2025','60 people',at('b5','trial')-.05,-.3)];
 {const h=hB[0],t=mr-.12;h.to(t,{s:1.34},.8,'spring');h.lay[2].to(t,{a:1},.4);h.lay[1].to(t,{a:1},.4);h.lay[0].to(t,{a:.95},.4);h.throb.to(t,{a:1},.4);S.sfx(t,'thud',.7);h.to(wk-.1,{s:1.18},.5,'back')}
 hB[1].to(wk-.1,{s:.5},.6,'io');
 S.cam.to(mr-.2,{s:1.04,x:-14,y:-14},1.2,'io');
 // ================= b6: the same root, close, with a lesion. Healing closes it =================
 const b6=B.b6.t0,he=at('b6','healing'),co=at('b6','cohort'),li=at('b6','linked'),tw6=at('b6','twice');
 sl.forEach((g,i)=>g.exit(b6-.36+i*.05,{y:'-=460'},.36));cal.exit(b6-.36,{y:'+=460',rot:-14},.36,'in');[tp,tn].forEach(q=>q.exit(b6-.36,{a:0},.25));
 hB[0].to(b6-.4,{s:.2,a:0},.4,'in');hB[1].to(b6-.4,{s:.2,a:0},.4,'in');
 S.cam.to(b6-.3,{s:1,x:0,y:0},.7,'io');C.to(b6-.25,{s:1.42,x:318,y:930},.95,'io');S.sfx(b6-.25,'whoosh',.5);
 const nb1=S.paper(G.blob(0,0,134,126,{seed:14,amp:.05}),{color:'#f3e3ba',to:'#e6cc92',lift:0,thick:0,rim:0,res:2,shadow:0,rough:2,px:0,py:0,paint:c=>{const r=rng(4);for(let i=0;i<26;i++){const a=r()*6.3,d=Math.sqrt(r())*112;c.fillStyle='rgba(196,154,94,.55)';c.beginPath();c.ellipse(Math.cos(a)*d,Math.sin(a)*d*.92,4+r()*8,3+r()*5,r()*3,0,7);c.fill()}}});
 const hol=S.paper(G.blob(0,0,134,126,{seed:14,amp:.05}),{color:'#5a2c22',to:'#2a1413',lift:0,thick:0,rim:-2,res:2,shadow:0,rough:2.4,px:0,py:0}),hol2=S.paper(G.blob(3,-3,92,84,{seed:9,amp:.07}),{color:'#3a1a17',to:'#1c0d0f',lift:0,thick:0,rim:-1,res:2,shadow:0,rough:2.4,px:0,py:0});les.add(nb1,hol,hol2);
 nb1.from(he-.05,{s:.2},.6,'back');hol.from(he-.05,{s:.2},.6,'back');hol2.from(he+.02,{s:.1},.6,'back');S.sfx(he-.05,'thud',.6);
 [[co,.74,.66],[li,.46,.36],[tw6,.0,.0]].forEach(([t,a,b],i)=>{hol.to(t-.08,{s:a},.55,'io');hol2.to(t-.08,{s:b},.5,'io');S.sfx(t-.08,'tap',.5)});
 // gold chain from the foramen ring to the result: a link, nothing stronger
 const cx=792,cy=1010,lk=S.group({order:58}),card=S.group({x:cx,y:cy,order:57}),cp=S.paper(G.rrect(-228,-164,456,328,30),{color:'#1b2030',to:'#17223a',lift:26,thick:4,rough:.4,px:0,py:0}),eye=S.paper(G.add(G.ellipse(-228,-112,24),G.ellipse(-228,-112,12)),{color:'gold',to:'gold2',lift:6,thick:3,rough:.2,res:2});
 const o1=S.text('OR 2.2',{x:4,y:-10,size:130,color:'yellow'}),o2=S.text('95% CI 1.4 to 3.6',{y:104,size:42,weight:600,color:'enamel'}),o3=S.text('2,484 roots',{size:42,res:2,weight:600,color:'enamel'});card.add(cp,eye,o3,o1,o2);o3.k.y=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];o3.k.s=[{t:-1e9,d:0,a:1.5,b:1.5,e:E.lin}];o3.to(tw6-.3,{x:10,y:-106,s:1},.4,'io');
 card.from(co-.05,{x:'+=560',rot:8},.6,'soft').sway({rot:.7,period:4.5}).sfx(co-.05,'slide',.6);o1.from(tw6-.1,{s:.4,a:0},.4,'back').sfx(tw6-.08,'pop',.6);o2.from(tw6+.3,{a:0,y:'+=20'},.35,'soft');
 const P0=[318+52,930-8],P1=[cx-232,cy-112],nL=7;for(let i=0;i<nL;i++){const u=(i+.5)/nL,f=v=>[lerp(P0[0],P1[0],v),lerp(P0[1],P1[1],v)+Math.sin(v*Math.PI)*34],[x,y]=f(u),n=f(u+.04),ang=Math.atan2(n[1]-y,n[0]-x)*180/Math.PI,e=i%2,q=S.paper(e?G.rrect(-19,-5,38,10,5):G.add(G.rrect(-21,-13,42,26,13),G.rrect(-13,-5.5,26,11,5.5)),{x,y,rot:ang,color:'gold',to:'gold2',lift:9,thick:3,rough:.2,res:2,px:0,py:0});q.from(li-.1+i*.06,{s:0,rot:ang+60},.3,'back').sway({y:2,rot:2,period:3.2,phase:i*.08});lk.add(q)}S.sfx(li-.05,'tick',.7);S.sfx(li+.2,'tick',.6);
 // ================= b7: two chimney stacks, one baseline. 100% = 480 px =================
 const b7=B.b7.t0,BY=1302,H=480,X1=312,X2=618,WW=252,v82=81.9,v70=69.6,e82=at('b7','82'),e70=at('b7','70'),t2=at('b7','twice',1),hl=at('b7','healing');
 for(const g of[lk,card])g.exit(b7-.4,{a:0,x:'+=120'},.3);C.exit(b7-.36,{y:'+=1000'},.55,'in');
 const stack=(x,v,col,label,val)=>{const h=v/100*H,g=S.group({x,y:BY,order:20}),bk=S.paper(G.rect(-WW/2,-h,WW,h),{color:col,to:mix(col,'night',.14),lift:16,thick:5,rough:.8,dir:'up',px:0,py:0,paint:c=>{c.strokeStyle='rgba(20,16,20,.20)';c.lineWidth=4;let r=0;for(let y=-26;y>-h;y-=34,r++){c.beginPath();c.moveTo(-WW/2,y);c.lineTo(WW/2,y);c.stroke();for(let X=-WW/2+(r%2?30:62);X<WW/2;X+=64){c.beginPath();c.moveTo(X,y);c.lineTo(X,y+34);c.stroke()}}c.fillStyle='rgba(20,16,20,.10)';c.fillRect(-WW/2,-h,WW,20)}});
  g.h=h;g.bk=bk;g.val=S.text(val,{y:-h+96,size:106,color:'night',lift:2,thick:0,rim:0});g.lab=S.tag(label,{y:-44,size:36,color:'#1b2030',ink:'enamel',lift:4});return g};
 const s82=stack(X1,v82,'yellow','patency','82%'),s70=stack(X2,v70,'steel','no patency','70%'),fS=file(15,{len:330,o:{y:-s82.h-46}}),lid=S.paper(G.rrect(-WW/2-14,-s70.h,WW+28,26,5),{color:'#7d8ba0',to:'#5b6a82',lift:9,thick:3,rough:.4});
 const fMask=S.group({});fMask.add(fS);const rim=S.paper(G.rrect(-WW/2-14,-s82.h,WW+28,26,5),{color:'#e0a838',to:'#c48a24',lift:7,thick:3,rough:.4});s82.add(fMask,s82.bk,rim,s82.lab,s82.val);rim.from(at('b7','82')-.02,{a:0},.12);s70.add(s70.bk,lid,s70.lab,s70.val);
 const floor=S.paper(G.rect(60,BY,960,9),{color:'enamel',lift:4,thick:1,rough:.4,order:21,dir:'right'}).from(b7+.08,{wipe:0},.5,'out');
 s70.bk.from(b7+.02,{wipe:0},.6,'out').sfx(b7+.02,'slide',.6);s70.lab.from(b7+.35,{s:.5,a:0},.35,'back');lid.from(b7+.3,{y:'-=320',rot:-14},.5,'bounce').sfx(b7+.62,'tap',.6);
 const line=S.dyn((c,t)=>{const p=E.out(clamp((t-(b7+.25))/.5));c.setLineDash([20,14]);c.lineWidth=5;c.strokeStyle='rgba(244,236,220,.9)';c.beginPath();c.moveTo(178,BY-H);c.lineTo(lerp(178,1020,p),BY-H);c.stroke();c.setLineDash([])},{order:19}).show(b7+.25);
 const l100=S.text('100%',{x:112,y:BY-H,size:42,weight:600,color:'enamel',order:20}).from(b7+.25,{a:0},.3);
 // the ghost: what "twice the healing" would look like. It breaks through the 100% line, so it cannot be right
 const gh=2*v70/100*H,ghost=S.group({x:X1,y:BY,order:22}),gs=S.dyn((c,t)=>{const p=E.soft(clamp((t-(t2-.12))/.5)),h=gh*p;c.fillStyle='rgba(230,86,91,.20)';c.fillRect(-WW/2,-h,WW,h);c.setLineDash([22,13]);c.lineDashOffset=-t*30;c.lineWidth=7;c.strokeStyle='#ef7a72';c.strokeRect(-WW/2,-h,WW,h);c.setLineDash([])}),gx2=S.group({y:-gh+96});gx2.add(S.paper(D.cross,{s:.60,color:'red',to:'#b8353c',lift:12,thick:4,px:0,py:0}));
 ghost.add(gs,S.text('2×',{y:-gh+330,size:120,color:'#ffb3a8'}).from(t2,{s:.5,a:0},.3,'back'),gx2);gx2.from(hl-.08,{s:2.4,a:0},.3,'back').sfx(hl-.05,'thud',.8);ghost.show(t2-.12).sfx(t2-.12,'whoosh',.6);ghost.exit(at('b7','retreatment')-.02,{y:'+=780',rot:-16},.55,'in').sfx(at('b7','retreatment')-.02,'tear',.6);
 s82.bk.from(e82-.42,{wipe:0},.62,'out').sfx(e82-.4,'slide',.6);s82.lab.from(e82-.2,{s:.5,a:0},.35,'back');s82.val.from(e82,{s:.4,a:0},.4,'back').sfx(e82,'pop',.6);
 fMask.from(at('b7','patency')-.12,{y:'+=90'},.5,'back').sfx(at('b7','patency')-.1,'slide',.4);s70.val.from(e70-.06,{s:.4,a:0},.4,'back').sfx(e70-.04,'pop',.6);
 const rt=S.text('of retreated\nroots healed',{x:894,y:1130,size:44,weight:600,lh:1.2,color:'enamel',order:20}).from(at('b7','retreatment')+.12,{a:0,y:'+=24'},.4,'soft');
 // ================= b8: the lidded stack becomes a root again, and its front opens =================
 const b8=B.b8.t0,cn=at('b8','canals'),st=at('b8','stayed'),bl=at('b8','blocked'),hd=at('b8','harder'),sr=at('b8','start');
 for(const g of[floor,line,l100,rt])g.exit(b8-.4,{a:0},.25);s82.exit(b8-.42,{x:'-=560'},.42,'in');s70.val.exit(b8-.4,{a:0},.2);s70.lab.exit(b8-.4,{a:0},.2);lid.exit(b8-.34,{y:'-=260',rot:30,a:0},.35,'out');
 const mid=[[560,1640],[560,1420],[556,1290],[546,1150],[524,1010],[474,886],[394,796],[322,752]],ctr=G.smooth(mid,false)[0],N=ctr.length;
 const tube=(w,a=0,b=1)=>{const p=ctr.slice(Math.floor(a*(N-1)),Math.floor(b*(N-1))+1),n=p.length,L=[],R=[];p.forEach((q,i)=>{const m=p[Math.max(0,i-1)],o=p[Math.min(n-1,i+1)],d=Math.hypot(o[0]-m[0],o[1]-m[1])||1,h=w(a+(b-a)*i/(n-1));L.push([q[0]-(o[1]-m[1])/d*h,q[1]+(o[0]-m[0])/d*h]);R.unshift([q[0]+(o[1]-m[1])/d*h,q[1]-(o[0]-m[0])/d*h])});return[[...L,...R]]};
 // width along the root, u = 0 at the crown side, 1 at the tip
 const rw=(d)=>u=>{const v=1-u,w=u<.22?lerp(196,166,clamp((u-.05)/.17)):166*Math.pow(clamp(v/.78),.46);return Math.max(3,Math.min(w,30+v*1500)-d)};
 const cap=(w)=>{const s=tube(w)[0];return[s]};
 const E0=S.group({order:15}),jc=(()=>{const r=rng(17),sp=[];for(let i=0;i<270;i++)sp.push([r()*1300-110,430+r()*860,6+r()*15,r()]);const sk=cap(rw(-15));
  const bone=S.paper(G.rect(-110,420,1300,900),{color:'bone',to:mix('bone','marrow',.28),lift:14,thick:4,res:1.1,paint:c=>{for(const[X,Y,R,q]of sp){c.fillStyle=q>.5?'rgba(168,122,66,.80)':'rgba(190,146,86,.70)';c.beginPath();c.ellipse(X,Y,R*(.8+q*.8),R*(1.1-q*.45),q*3,0,7);c.fill();c.fillStyle='rgba(112,74,36,.36)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+q*.5),R*.42,q*3,0,7);c.fill()}c.beginPath();sk[0].forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.lineJoin='round';c.lineWidth=46;c.strokeStyle='rgba(238,212,160,.55)';c.stroke();c.lineWidth=24;c.strokeStyle='#f0dcae';c.stroke()}});
  const pd=S.paper(sk,{color:'pdl',lift:0,thick:0,rim:0,shadow:0,rough:.8}),p=[];for(let X=-110;X<=1190;X+=12){const u=clamp((Math.abs(X-560)-150)/140);p.push([X,1302+70*(u*u*(3-2*u))])}for(let X=1190;X>=-110;X-=12)p.push([X,1230+9*Math.sin(X/47)]);return{bone,pd,gum:S.paper([p],{color:'gum',to:mix('gum','pulp',.25),lift:10,thick:4})}})();
 const inO=S.paper(cap(rw(0)),{color:mix('dentin','marrow',.42),lift:6,thick:3,res:1.4}),inD=S.paper(cap(rw(15)),{color:'dentin',to:mix('dentin','marrow',.2),lift:1,thick:0,rim:-1,res:1.4});
 // canal with a ledge gouged in the outer wall of the bend, a pale calcified plug, and only a hairline beyond it
 const cw=u=>u<.74?lerp(33,15,clamp(u/.74)):lerp(10,5,(u-.74)/.26),inC=S.paper(tube(cw),{color:'pdl',to:mix('pdl','ink',.35),lift:0,thick:0,rim:-1,res:1.8,rough:.8});
 const P=u=>ctr[Math.round(clamp(u)*(N-1))],led=S.paper([[[P(.50)[0]+10,P(.50)[1]+26],[P(.55)[0]+34,P(.55)[1]-12],[P(.56)[0]+30,P(.56)[1]-22],[P(.60)[0]+8,P(.60)[1]-4]]],{color:mix('pdl','ink',.2),lift:0,thick:0,rim:0,shadow:0,res:2});
 const plug=S.paper(tube(u=>16+3*Math.sin(u*90),.735,.83),{color:'#fff6de',to:'#e2cfa0',lift:3,thick:1,rough:2,res:2.4,paint:c=>{const r=rng(3),[x,y]=P(.78);c.fillStyle='rgba(150,112,64,.6)';for(let i=0;i<22;i++){c.beginPath();c.arc(x+(r()-.5)*90,y+(r()-.5)*70,1.5+r()*3,0,7);c.fill()}}});
 const LEN=[0];for(let i=1;i<N;i++)LEN.push(LEN[i-1]+Math.hypot(ctr[i][0]-ctr[i-1][0],ctr[i][1]-ctr[i-1][1]));const atL=l=>{l=clamp(l,0,LEN[N-1]-1);let i=1;while(LEN[i]<l)i++;const u=(l-LEN[i-1])/(LEN[i]-LEN[i-1]||1),a=ctr[i-1],b=ctr[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[lerp(a[0],b[0],u),lerp(a[1],b[1],u),(b[0]-a[0])/d,(b[1]-a[1])/d]},PLUG=LEN[Math.floor(.735*(N-1))]-2;
 const fC=S.dyn((c,t,n)=>{const L=n.get('v',t)*PLUG,hw=d=>d<22?lerp(1.4,6.4,d/22):6.4+d*.0125,A1=[],B1=[];for(let d=0;d<=L;d+=d<22?5:14){const[x,y,tx,ty]=atL(L-d),h=hw(d);A1.push([x-ty*h,y+tx*h]);B1.unshift([x+ty*h,y-tx*h])}
  const path=()=>{c.beginPath();[...A1,...B1].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};c.save();c.translate(5,8);path();c.fillStyle='rgba(8,8,20,.42)';c.fill();c.restore();path();c.fillStyle='#e9eff6';c.fill();c.save();c.clip();c.strokeStyle='rgba(72,96,132,.78)';c.lineWidth=8;for(let d=16;d<L;d+=23){const[x,y,tx,ty]=atL(L-d),h=hw(d)+3;c.beginPath();c.moveTo(x-ty*h-tx*6,y+tx*h-ty*6);c.lineTo(x+ty*h+tx*6,y-tx*h+ty*6);c.stroke()}c.restore();path();c.lineWidth=1.5;c.strokeStyle='rgba(255,255,255,.7)';c.stroke()});fC.k.v=[{t:-1e9,d:0,a:.16,b:.16,e:E.lin}];
 // the closed front of the root: morphs out of the stack, then swings open
 const s0=[[[X2-WW/2,BY-s70.h],[X2+WW/2,BY-s70.h],[X2+WW/2,BY],[X2-WW/2,BY]]],door=S.morph(s0,[cap(rw(0))[0].map(([a,b])=>[a,Math.min(b,1520)])],{color:mix('dentin','marrow',.16),to:mix('dentin','marrow',.5),lift:12,thick:4,order:17,steps:24,px:P(.42)[0]-168});
 door.show(b8-.32).to(b8-.32,{m:1},.62,'io').sfx(b8-.3,'whoosh',.5);s70.bk.exit(b8-.3,{a:0},.22);
 E0.add(jc.bone,jc.pd,jc.gum,inO,inD,inC,led,plug,fC);jc.bone.from(b8-.38,{y:'+=900'},.62,'soft');jc.gum.from(b8-.34,{y:'+=500'},.62,'soft');jc.pd.show(b8+.2);[inO,inD,inC,led,plug].forEach(q=>q.show(b8+.31));fC.show(b8+.31);
 door.to(cn-.02+.12,{flip:96,shade:.25},.62,'io').sfx(cn+.1,'flip',.7);door.to(cn+.62,{a:0},.1);
 fC.to(cn+.15,{v:.5},st-cn-.1,'io').to(st+.05,{v:.47},.12,'io').to(st+.18,{v:1},Math.max(.2,bl-st-.2),'in').to(bl-.01,{v:.93},.18,'out').to(bl+.2,{v:1},.16,'in').to(bl+.38,{v:.95},.2,'out').to(bl+.62,{v:1},.2,'in').to(bl+.84,{v:.97},.5,'out');S.sfx(bl-.01,'thud',.7);S.sfx(bl+.36,'thud',.55);S.sfx(st+.05,'tick',.6);
 plug.to(bl-.01,{x:-3,y:-3},.06).to(bl+.06,{x:0,y:0},.2,'spring').to(bl+.36,{x:-3,y:-3},.06).to(bl+.43,{x:0,y:0},.2,'spring');
 const [qx,qy]=P(.785),[lx,ly]=P(.555);
 note('calcified',{x:236,y:968,tx:qx-14,ty:qy+18,t0:bl+.12,t1:B.b9.t0-.4,color:'cream'});
 note('ledge',{x:836,y:842,tx:lx+34,ty:ly-14,t0:hd-.5,t1:B.b9.t0-.4,color:'cream'});
 note('sharp curve',{x:836,y:1004,tx:P(.50)[0]+118,ty:P(.50)[1]+6,t0:hd-.05,t1:B.b9.t0-.4,color:'cream'});
 const pg=S.dyn((c,t)=>{const p=clamp((t-sr+.08)/.3),k=.5+.5*Math.sin((t-sr)*5);c.beginPath();const a=tube(()=>27,.715,.85)[0];a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.lineJoin='round';c.lineWidth=8;c.strokeStyle='#f4c14e';c.globalAlpha=p;c.stroke();c.lineWidth=20+10*k;c.globalAlpha=p*(.18+.16*k);c.stroke()},{order:18}).show(sr-.08);S.sfx(sr-.05,'pop',.6);
 S.cam.to(b8+.4,{s:1.10,x:-30,y:-20},1.6,'io');
 // ================= b9: one small trial in a very wide field =================
 const b9=B.b9.t0,ra=at('b9','randomized'),di=at('b9','difference'),hh=at('b9','healing'),sl9=at('b9','small');
 S.cam.to(b9-.4,{s:1,x:0,y:0},.6,'io');E0.exit(b9-.36,{y:'+=1000'},.5,'in');pg.exit(b9-.4,{a:0},.2);
 const Z=.30,clus=S.group({x:540,y:990,order:20}),CS=1.20,cGap=[79,98],num=[];
 [[-256,20,17,true,'85%','patency'],[256,22,19,false,'86%','no patency']].forEach(([X,n,ok,fil,pc,lb],q)=>{const t0=q?ra-.12:at('b9','2019')-.3;
  for(let k=0;k<n;k++){const i=k%5,j=Math.floor(k/5),x=X+(i-2)*cGap[0],y=-122+j*cGap[1],a=icon(x,y,CS,'steel'),t=t0+k*.022;a.from(t,{y:'-=520',rot:(k%3-1)*24},.5,'bounce');
   if(fil){const tq=tipOf();a.add(tq);a.kids.reverse()}clus.add(a);
   if(k<ok){const u=di-.1+k*.03,g=S.group({x,y,s:CS});if(fil)g.add(tipOf());g.add(clone('gold',()=>mk('#f4c14e','#d99a1f')));g.from(u,{s:.5},.3,'back');clus.add(g);a.t1=u+.1}}
  const nt=S.text(pc,{x:X,y:-318,size:132,color:q?'steel':'yellow'}).from(di+.5+q*.14,{s:.5,a:0},.4,'back'),lt=S.text(lb,{x:X,y:-222,size:42,weight:600,color:'enamel'}).from(t0+.62,{a:0,y:'+=20'},.35,'soft');clus.add(nt,lt);num.push(nt,lt)});
 S.sfx(at('b9','2019'),'drop',.6);S.sfx(ra+.2,'drop',.6);S.sfx(di-.05,'slide',.5);S.sfx(di+.5,'pop',.5);
 const big=S.dyn((c,t)=>{const p=clamp((t-sl9+.1)/1.1),gxx=cGap[0]*Z,gyy=cGap[1]*Z;c.lineWidth=2.4;c.strokeStyle='#b4c8e6';for(let j=-15;j<=14;j++)for(let i=-24;i<=24;i++){const x=i*gxx,y=-122*Z+j*gyy;if(y<-352||y>330)continue;if(Math.abs(x)<202&&y>-92&&y<136)continue;const d=Math.hypot(x,y)/640,u=clamp((p-d*.72)/.24);if(u<=0)continue;c.globalAlpha=u*(.42+.14*Math.sin(t*1.6+i*.5+j*.7));const s=CS*Z*E.back(u);c.beginPath();for(const[X,Y]of ICON[0])c.lineTo(x+X*s,y+Y*s);c.closePath();c.stroke()}},{x:540,y:990,order:19}).show(sl9-.1);
 clus.to(sl9-.12,{s:Z},.85,'io').sfx(sl9-.1,'whoosh',.6);num.forEach(n=>n.to(sl9-.12,{a:0},.3));
 const patch=S.dyn((c,t)=>{const p=E.soft(clamp((t-sl9-.55)/.4));c.globalAlpha*=clamp(p);c.lineWidth=8;c.strokeStyle='#f2bf47';c.beginPath();c.roundRect(-186*p,-70*p,372*p,178*p,28);c.stroke()},{x:540,y:990,order:24}).show(sl9+.5);
 const only=S.group({x:540,y:812,order:60}),oP=S.paper(G.rrect(-250,-76,500,150,30),{color:'#1b2030',to:'#17223a',lift:24,thick:4,rough:.4,px:0,py:0});only.add(oP,S.text('50 teeth',{y:-20,size:92,color:'yellow'}),S.text('enrolled, 12 months',{y:44,size:38,weight:600,color:'enamel'}));only.from(sl9+.55,{y:'+=60',a:0,s:.8},.4,'back').sfx(sl9+.55,'pop',.5);
 // ================= b10: back to the first root. Slim file just through, the opening unchanged =================
 const b0=B.b10.t0,sml=at('b10','small'),gen=at('b10','gently'),en=at('b10','enlarge');
 for(const g of[clus,big,patch,only])g.exit(b0-.46,{a:0},.2);
 A.set(b0-.45,{a:1,s:1,rot:0,x:540,y:AY+900}).to(b0-.34,{y:AY},.75,'soft').sfx(b0-.32,'whoosh',.5);for(const n of[world,front,ja.socks[1]])n.set(b0-.5,{a:1});hA.set(b0-.5,{a:0});rA.set(b0-.5,{a:0});fA.set(b0-.5,{y:470});
 const pt=at('b10','patency')+.34;rA.set(pt,{a:1,s:2.4}).to(pt,{s:1},.42,'back').sfx(pt+.05,'tick',.8);spark(pt+.28,540,AY);fA.to(at('b10','reasonable')-.1,{y:250},.8,'soft').sfx(at('b10','reasonable')-.05,'slide',.5);
 const fat=file(52,{res:1.2,lift:20,pitch:42,o:{x:842,y:830,order:26}});fat.from(sml+.3,{y:'+=640'},.7,'soft').sway({rot:.8,period:4}).sfx(sml+.3,'slide',.5);
 fA.to(sml-.12,{y:96},.6,'soft').sfx(sml-.1,'slide',.6);note('size 8 or 10',{x:206,y:884,tx:538,ty:AY+150,t0:sml-.05,color:'purple',size:38});
 fA.to(gen-.05,{y:-58},1.15,'sine');
 fat.to(en-.38,{x:604,y:792,rot:-13},.52,'io').to(en+.2,{x:850,y:850,rot:7},.4,'back').to(en+.75,{y:1560,rot:0},.7,'in');fat.t1=en+1.5;S.sfx(en+.18,'thud',.8);S.sfx(en+.8,'slide',.4);
 rA.to(en+.1,{s:1.14},.12,'out').to(en+.22,{s:1},.5,'spring');spark(en+.18,540,AY,{r1:150});
 const nox=S.paper(D.cross,{x:842,y:762,s:.52,color:'red',to:'#b8353c',lift:14,thick:4,order:60,px:0,py:0}).from(en+.2,{s:1.6,a:0},.28,'back').exit(en+.95,{a:0,y:'+=90'},.4);
 S.cam.to(en+.7,{s:1.07,y:-24},2.6,'sine');
 S.coverAt=less-.14;S.coverCam={s:1.14,x:0,y:62};
};
