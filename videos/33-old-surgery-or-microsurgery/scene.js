module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font,createCanvas,TEX,trace,roughen})=>{
 const M=require('../kit2/material.js'),B=S.B,LO=+(process.env.KIT_LO||1),TAU=Math.PI*2,RAD=Math.PI/180;
 S.world('house',{seed:33});S.opts.frame=false;
 S.headline('b1',{sub:'Apical surgery, old way vs microsurgery'}).headline('b2',{sub:'Pooled success, different studies',gold:['gap']})
  .headline('b3',{sub:'12 and 9 studies, none in both'}).headline('b5',{gold:['did','it?']}).headline('b6',{sub:'Complete healing, not randomized'})
  .headline('b7',{sub:'1-year success, P = .056'}).headline('b8',{sub:'Microsurgery only, different studies'});
 // ---------- helpers
 // sprite with its own alpha: draw(c) lays many lit pieces on clear air
 const free=([x0,y0,x1,y1],draw,o={})=>{const n=S.paper(G.rect(x0,y0,x1-x0,y1-y0),{px:0,py:0,lift:12,...o});n.bake=()=>n.sp||(n.sp=(()=>{const area=(x1-x0)*(y1-y0),res=(o.res||(area>6e5?1:1.2))*LO,pad=12,w=Math.ceil((x1-x0+pad*2)*res),h=Math.ceil((y1-y0+pad*2)*res),f=createCanvas(w,h),c=f.getContext('2d');c.scale(res,res);c.translate(pad-x0,pad-y0);draw(c);c.setTransform(1,0,0,1,0,0);if(o.tex!==0){c.globalAlpha=o.tex??.3;c.globalCompositeOperation='source-atop';c.fillStyle=c.createPattern(TEX,'repeat');c.fillRect(0,0,w,h)}
   const sh=[];if(o.shadow!==0)for(const b of[5,14,34]){const k=.25/res,p=Math.ceil(b*.75),t=createCanvas(Math.ceil(w*k)+p*2,Math.ceil(h*k)+p*2),q=t.getContext('2d');q.filter=`blur(${b*.25}px)`;q.drawImage(f,p,p,w*k,h*k);q.filter='none';q.globalCompositeOperation='source-in';q.fillStyle='#030920';q.fillRect(0,0,t.width,t.height);sh.push({c:t,p:p*4,w:t.width*4,h:t.height*4})}
   return{face:f,sh,x:x0-pad,y:y0-pad,w:w/res,h:h/res,b:{x:x0,y:y0,w:x1-x0,h:y1-y0}}})());return n};
 const ys=(f,a,b,d=12)=>{const n=Math.max(1,Math.round(Math.abs(b-a)/d));return[...Array(n+1)].map((_,i)=>{const y=lerp(a,b,i/n);return[f(y),y]})};
 const tab=T=>y=>{let i=0;while(i<T.length-2&&y>T[i+1][0])i++;const u=clamp((y-T[i][0])/(T[i+1][0]-T[i][0]));return lerp(T[i][1],T[i+1][1],u)};
 const sm=p=>G.smooth(p,false)[0];
 const stroke=(c,p,w,col,a=1)=>{c.save();c.globalAlpha*=a;c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();c.restore()};
 const inside=(c,s,fn)=>{c.save();trace(c,s);c.clip('evenodd');fn();c.restore()};
 // a raised band along an edge of the sheet (call inside a clip): stacked lamellae, each one step further in
 const band=(c,p,w,cols,{lift=5,n=cols.length}={})=>{const k=Math.hypot(c.getTransform().a,c.getTransform().b);cols.forEach((col,i)=>{c.save();if(lift){c.shadowColor='rgba(3,8,28,.5)';c.shadowBlur=(i?2.2:lift*1.5)*k;c.shadowOffsetX=(i?.6:lift*.4)*k;c.shadowOffsetY=(i?1:lift*.7)*k}stroke(c,p,2*w*(1-i/n),col);c.restore()})};
 // soft dark light-fall over a painted sheet
 const shadeR=(c,x,y,r0,r1,a,col='4,8,26')=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(1,`rgba(${col},${a})`);c.fillStyle=g;c.fillRect(-2000,-2000,5000,5000)};

 const clipTo=(sh,win)=>{let A=0;win.forEach((p,i)=>{const q=win[(i+1)%win.length];A+=p[0]*q[1]-q[0]*p[1]});const sg=A>0?1:-1;return sh.map(poly=>{let p=poly;for(let i=0;i<win.length&&p.length;i++){const a=win[i],b=win[(i+1)%win.length],d=q=>sg*((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0])),o=[];for(let j=0;j<p.length;j++){const u=p[j],v=p[(j+1)%p.length],du=d(u),dv=d(v);if(du>=0)o.push(u);if(du>=0!==dv>=0){const t=du/(du-dv);o.push([lerp(u[0],v[0],t),lerp(u[1],v[1],t)])}}p=o}return p}).filter(p=>p.length>2)};
 const quad=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];

 // ---------- anatomy: root end in side view. Root axis x=0, points up; level cut at y=0; facial side to the left. 38 units = 1 mm
 const TOP=-640,GAP=12;
 const hw=y=>lerp(92,152,Math.pow(clamp((y+140)/800),.9)),cwd=y=>lerp(12,21,clamp((y+140)/800));
 const fx=tab([[-640,-330],[-420,-300],[-260,-272],[-100,-246],[30,-226],[200,-208],[400,-198],[640,-192]]);
 const cutL=b=>lerp(92,5,b),cutR=b=>lerp(-92,-5,b),cutAt=(b,x)=>{const a=cutL(b),r=cutR(b);return lerp(a,r,(x+hw(a))/(hw(a)+hw(r)))},cutRot=b=>Math.atan2(cutR(b)-cutL(b),hw(cutL(b))+hw(cutR(b)))/RAD;
 const amalgam=(o={})=>free([-60,-22,60,66],c=>{M.cut(c,'M-45 -8 C-30 -13 28 -12 45 -7 L36 22 C30 50 -30 52 -37 24Z',{color:'#c9d0da',to:'#5f6876',lift:0,rough:1.2,rim:1.4,paint:q=>{const r=rng(4);for(let i=0;i<46;i++){const x=-44+r()*88,y=-10+r()*58,w=4+r()*11;q.fillStyle=r()>.5?'rgba(255,255,255,.32)':'rgba(24,32,50,.30)';q.beginPath();q.moveTo(x,y);q.lineTo(x+w,y+r()*6);q.lineTo(x+w*.6,y+w*.8);q.closePath();q.fill()}M.foil(q,-46,-14,92,66,{a:.75,angle:28});for(let i=0;i<9;i++){q.fillStyle='rgba(18,24,38,.65)';q.beginPath();q.arc(-36+r()*72,-4+r()*44,1+r()*2,0,7);q.fill()}}})},{lift:5,...o});
 const creamPlug=(o={})=>free([-24,-14,24,126],c=>{const r=rng(8);M.cut(c,'M-17 -5 C-8 -8 8 -8 17 -5 L16.5 104 Q15 117 0 119 Q-15 117 -16.5 104Z',{color:'#fffdf4',to:'#e9dcbc',lift:0,rough:.5,rim:1.3,paint:q=>{const g=q.createLinearGradient(-17,0,17,0);g.addColorStop(0,'rgba(160,126,74,.25)');g.addColorStop(.3,'rgba(255,255,255,.7)');g.addColorStop(.62,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(120,84,40,.42)');q.fillStyle=g;q.fillRect(-20,-10,40,140);for(let i=0;i<60;i++){q.fillStyle=r()>.5?'rgba(150,118,70,.35)':'rgba(255,255,255,.7)';q.beginPath();q.arc(-16+r()*32,-4+r()*120,.7+r()*1.3,0,7);q.fill()}}})},{lift:4,...o});
 const COLD=(c,k=.5)=>mix(c,'#7d92b4',k),WARM=c=>c;
 const anat=(BOT=640)=>{
 const rootS=(b,q=0,qt=0)=>[[...ys(y=>-hw(y)+q,BOT,cutL(b)+q*.45+qt),...ys(y=>hw(y)-q,cutR(b)+q*.45+qt,BOT)]];
 const canalS=(b,q=0,top=0)=>[[...ys(y=>-cwd(y)-q,BOT,cutAt(b,-12)+top),...ys(y=>cwd(y)+q,cutAt(b,12)+top,BOT)]];
 const CR=o=>{const A=[[-268,-262],[-196,-292],[-96,-306],[14,-296],[112,-250],[172,-168],[188,-72],[168,14],[128,74]],Bq=[[-250,-118],[-200,-132],[-118,-146],[-20,-150],[62,-140],[118,-104],[140,-52],[134,2],[118,34]];return A.map((p,i)=>[lerp(p[0],Bq[i][0],o),lerp(p[1],Bq[i][1],o)])};
 const crypt=o=>{const p=CR(o),e=p[p.length-1];p[0]=[fx(p[0][1]),p[0][1]];e[0]=hw(e[1])+GAP;return sm(p)},sill=o=>lerp(196,34,o);
 // the cut top of the facial plate: a clean slanted osteotomy edge, lower on the outside
 const plateTop=o=>{const yd=sill(o);return[[fx(yd+40)-1,yd+42],[fx(yd+36)+9,yd+33],[-hw(yd)-GAP-15,yd-3],[-hw(yd)-GAP-4,yd-1],[-hw(yd)-GAP,yd+9]]};
 // closed outline of the cavity, rounded towards the open facial side: the far wall of the bone hole
 const cavity=(o,q=0)=>{const p=crypt(o),yd=sill(o),a=p[0];return[[...p,[hw(140),160],[-hw(yd)-GAP,yd+34],[fx(yd+80)+6,yd+80],...sm([[fx(yd+60)-3,yd+50],[fx(yd)-15,yd-6],[fx(yd)-24,lerp(yd,a[1],.32)],[a[0]-16,lerp(yd,a[1],.72)],[a[0]-4,a[1]+14]])]]};
 const bowl=o=>{const A=[[60,140],[-60,186],[-168,184],[-226,122],[-258,0],[-280,-130]],Bq=[[64,60],[-60,52],[-150,44],[-214,22],[-250,-26],[-262,-74]];return G.smooth([...CR(o).slice(1,8),...A.map((p,i)=>[lerp(p[0],Bq[i][0],o),lerp(p[1],Bq[i][1],o)])])};
 const boneS=(o,R)=>{const p=crypt(o),e=p[p.length-1],yd=sill(o);return[[...ys(fx,TOP,p[0][1]-8),...p,...ys(y=>hw(y)+GAP,e[1]+8,BOT),[R(BOT),BOT],...ys(R,BOT,TOP).slice(1)],
   [...plateTop(o),...ys(y=>-hw(y)-GAP,yd+20,BOT),...ys(fx,BOT,yd+52)]]};
 // colour worlds: the old operation is cold steel, microsurgery is lit warm
 const cavityPaint=(o,T,cold)=>c=>{const cc=+cold,cav=cavity(o),C0=o<.5?[-6,-86]:[2,-44],R0=['#d49a68','#b56f49','#8f4634','#69302b','#491f22','#2d131b','#1a0a11'].map((q,i)=>mix(q,['#a3a7b1','#7f8496','#5f647c','#454b66','#2f354f','#1f2439','#131728'][i],cc));
  R0.forEach((col,i)=>{const s=1-i*.135,sh=G.tf(i?bowl(o):cav,{x:C0[0]*(1-s)+i*3,y:C0[1]*(1-s)+i*3,s}),bb=G.bbox(sh);M.hole(c,sh,{color:col,to:mix(col,'ink',.22),depth:9,rough:i?2.4:0,lip:cc>.5?'rgba(222,232,248,.36)':'rgba(255,218,176,.4)'});
   // cancellous bone on the far wall: small dark pores, fewer as it goes deeper
   if(i<4){const r=rng(31+i*7+o*3),n=o<.5?46-i*9:26-i*6;inside(c,sh,()=>{for(let j=0;j<n;j++){const x=bb.x+r()*bb.w,y=bb.y+r()*bb.h,q=3+r()*7*(1-i*.14);M.hole(c,G.blob(x,y,q*1.25,q*.85,{seed:j+i*50,amp:.3}),{color:mix(col,'ink',.55),depth:3,rough:0,tex:0,lip:cc>.5?'rgba(222,232,248,.22)':'rgba(255,214,170,.26)'})}})}});
  inside(c,cav,()=>{const r=rng(12+o*7),col=mix('#c9403a','#6b7ea9',cc),p=crypt(o),N=o<.5?5:5;for(let i=0;i<N;i++){const q=p[Math.floor(p.length*(.12+.7*i/(N-1)))],a=Math.atan2(C0[1]-q[1],C0[0]-q[0])/RAD;M.vessels(c,{from:[q[0]-Math.cos(a*RAD)*8,q[1]-Math.sin(a*RAD)*8],dir:a+(r()-.5)*40,len:(o<.5?74:46)+r()*22,w:o<.5?6:5.4,color:col,seed:i*3+4,depth:2,curl:1.3,lift:2.4,a:.9})}
   if(cc<.5)for(let i=0;i<16;i++){const x=-190+r()*300,y=-120+r()*110;c.fillStyle='rgba(214,52,48,.75)';c.beginPath();c.arc(x,y,1.2+r()*2.4,0,7);c.fill()}});
  // ligament: fibres across the gap, bone end nearer the crown
  for(const d of[-1,1]){const y0=d<0?sill(o)+16:crypt(o).pop()[1]-6;c.fillStyle=T('#7c3a30');c.beginPath();const a=ys(y=>d*(hw(y)-3),y0,BOT),b=ys(y=>d*(hw(y)+GAP+3),BOT,y0);[...a,...b].forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill();const A=[],Bq=[];for(let y=y0;y<BOT;y+=4.6)(A.length>Bq.length?Bq:A).push([[d*(hw(y)-2),y],[d*(hw(y)+GAP+2),y+7]]);M.lines(c,A,{color:T('#f0a78e'),w:1.9,a:.95});M.lines(c,Bq,{color:T('#d06a55'),w:1.7,a:.9})}};
 const bonePaint=(o,R,T,cold,seed=5)=>c=>{const s=boneS(o,R),cr=crypt(o),yd=sill(o),pt=plateTop(o),sock=ys(y=>hw(y)+GAP,cr[cr.length-1][1],BOT),sockL=ys(y=>-hw(y)-GAP,yd+12,BOT),out=ys(fx,TOP,BOT),pts=[...cr,...sock,...sockL].filter((_,i)=>i%2===0),out2=out.filter((_,i)=>i%2===0);
  const near=(L,p)=>{let d=1e9;for(const q of L)d=Math.min(d,(q[0]-p[0])**2+(q[1]-p[1])**2);return Math.sqrt(d)};
  M.trabecle(c,s,{seed,pitch:58,open:.95,strut:.2,mid:T('#b98448'),mid2:T('#94652f'),deep:T('#54301a'),keep:p=>near(pts,p)>50&&near(out2,p)>66});
  inside(c,s,()=>{const a=T('#f7e3b6'),b=T('#e9cb92'),d=T('#fdf0cf');
   band(c,out,44,[a,b,a,T('#dcb878'),a],{lift:6});
   band(c,sock,17,[b,d,a],{lift:5});band(c,sockL,15,[b,d,a],{lift:4});band(c,cr,24,[b,a,d],{lift:6});
   // freshly cut edge of the facial plate, a line of marrow in it
   band(c,pt,20,[b,d],{lift:5});const r=rng(seed+9);
   for(let i=0;i<13;i++){const y=yd+64+i*42+r()*10,x=lerp(fx(y)+50,-hw(y)-GAP-26,.2+r()*.6);M.hole(c,G.blob(x,y,3.4+r()*3,9+r()*9,{seed:i+3,amp:.25}),{color:T('#94652f'),depth:3,rough:0,tex:0})}
   for(let i=0;i<70;i++){const y=lerp(TOP,BOT,r()),x=fx(y)+10+r()*24;c.fillStyle=T('#8a5c2a');c.globalAlpha=.55;c.beginPath();c.ellipse(x,y,1.6,3.6,.08,0,7);c.fill()}c.globalAlpha=1})};
 const rootPaint=(b,T)=>c=>{const s=rootS(b),sideL=ys(y=>-hw(y),cutL(b),BOT),sideR=ys(y=>hw(y),cutR(b),BOT);
  let g=c.createLinearGradient(-160,0,160,0);g.addColorStop(0,T('#dcb074'));g.addColorStop(.5,T('#c4935a'));g.addColorStop(1,T('#9d6f3b'));c.fillStyle=g;c.fillRect(-300,-300,600,1200);
  inside(c,s,()=>{for(const p of[sideL,sideR])[13,9.5,6,3].forEach((w,i)=>stroke(c,p,2*w,i%2?T('#b98850'):T('#e6c186'),.85))});
  M.hole(c,rootS(b,14,2),{color:T('#fbe7bb'),to:T('#e4bd7c'),depth:6,rough:.6,lip:'rgba(255,250,230,.75)'});
  const t=(q,y0)=>[[...ys(y=>-lerp(hw(y),cwd(y),q),BOT,cutAt(b,-60)+y0),...ys(y=>lerp(hw(y),cwd(y),q),cutAt(b,60)+y0,BOT)]];
  M.hole(c,t(.42,18),{color:T('#f0cd8e'),to:T('#d6a560'),depth:7,rough:.8,lip:'rgba(255,246,216,.7)'});M.hole(c,t(.7,34),{color:T('#deb06a'),to:T('#b98142'),depth:7,rough:.8,lip:'rgba(255,240,205,.6)'});
  inside(c,rootS(b,14,2),()=>{const A=[],C=[];for(let y=-150,i=0;y<BOT;y+=5.4,i++)for(const d of[-1,1]){const w=hw(y),q=[];for(let j=0;j<=8;j++){const u=j/8;q.push([d*lerp(cwd(y)+4,w-13,u),y+10-u*16+Math.sin(u*6.283)*3.6])}(i%2?A:C).push(q)}M.lines(c,A,{color:'#7a4a1c',w:1.1,a:.42});M.lines(c,C,{color:'#fff6de',w:1.1,a:.5})});
  M.cut(c,canalS(b,6,8),{color:T('#fff0cf'),to:T('#eacb93'),lift:3,rough:.4});
  M.hole(c,canalS(b,0,-4),{color:T('#f59a4d'),to:T('#c8602a'),depth:6,rough:.3,lip:'rgba(255,238,210,.75)',paint:q=>{stroke(q,ys(y=>-cwd(y)*.38,-140,BOT),4,'rgba(255,240,214,.7)');stroke(q,ys(y=>cwd(y)*.45,-140,BOT),2,'rgba(120,48,10,.5)')}});
  // the cut face itself: a clean lit facet
  const L=[-hw(cutL(b)),cutL(b)],Rr=[hw(cutR(b)),cutR(b)];inside(c,s,()=>{M.cut(c,[[[L[0]-6,L[1]-8],[Rr[0]+6,Rr[1]-8],[Rr[0]+6,Rr[1]+11],[L[0]-6,L[1]+11]]],{color:T('#fffaf0'),to:T('#f6e2b8'),lift:4,rough:.5})})};
 // stacked sheets of one half of the picture. x0,y0 place the axis and the level cut; d=-1 mirrors it
 const siteAt=(g,{x0,y0,k=1,d=1,o,b,cold=false,R,seed,cool=.52,win})=>{const T=cold?q=>COLD(q,cool*cold):WARM,f=s=>{const q=G.tf(s,{x:x0,y:y0,sx:d*k,sy:k});return win?clipTo(q,win):q},pw=fn=>c=>{c.save();c.translate(x0,y0);c.scale(d*k,k);fn(c);c.restore()},p={};
  const Rl=y=>(R(y0+y*k)-x0)/(d*k);
  p.floor=S.paper(f(cavity(o).concat([[[-hw(sill(o))-GAP-6,sill(o)],[hw(160)+GAP+6,60],[hw(BOT)+GAP+6,BOT],[-hw(BOT)-GAP-6,BOT]]])),{color:mix('#4a2620','#26324d',+cold),to:mix('#241019','#141c33',+cold),lift:14,thick:4,rim:0,rough:0,plies:0,paint:pw(cavityPaint(o,T,cold))});
  p.bone=S.paper(f(boneS(o,Rl)),{color:T('#efd39c'),to:T('#cfa462'),lift:17,thick:6,rough:1.4,plies:0,paint:pw(bonePaint(o,Rl,T,cold,seed))});
  p.root=S.paper(f(rootS(b)),{color:T('dentin'),lift:15,thick:5,rough:.7,plies:0,paint:pw(rootPaint(b,T))});
  g.add(p.floor,p.bone,p.root);return p};
 return{siteAt,rootS,canalS,rootPaint,boneS,bonePaint,cavity,cavityPaint,bowl,crypt,sill}};
 const {siteAt}=anat(),{siteAt:siteTall}=anat(1080);

 // ================================================================== shot 1: one picture that is really two
 const tn=noise1(71),tn2=noise1(12),tear=y=>540+tn(y/120)*30+tn2(y/37)*13+tn(y/14+40)*5,wL=y=>7+Math.abs(tn2(y/21+90))*17,wR=y=>9+Math.abs(tn(y/17+60))*22;
 const t1=S.at('b1','never'),tH=S.at('b1','head'),t94=S.at('b1','94%'),b2=B.b2.t0;
 const back1=S.paper(G.rect(-120,480,1320,1000),{color:'#0a1020',to:'#141d38',lift:0,shadow:0,thick:0,rough:0,order:18,paint:c=>{const g=c.createRadialGradient(540,1010,20,540,1010,520);g.addColorStop(0,'rgba(70,86,130,.55)');g.addColorStop(1,'rgba(6,9,20,0)');c.fillStyle=g;c.fillRect(-120,480,1320,1000)}});
 const L=S.group({px:540,py:1430,order:20}),R=S.group({px:540,py:1430,order:21});
 // torn white core of each half
 const core=(g,d)=>{const e=y=>tear(y)-d*2,n=S.paper([[...ys(e,430,1500,5),[540+d*150,1500],[540+d*150,430]]],{color:'#fbf7ec',to:'#dcd6c6',lift:15,thick:3,rough:1.8,plies:0,paint:c=>{const r=rng(d+5),A=[];for(let i=0;i<420;i++){const y=430+r()*1070,x=e(y)+d*r()*30,l=5+r()*16,q=(r()-.5)*1.5;A.push([[x,y],[x+d*l*Math.cos(q),y+l*Math.sin(q)]])}M.lines(c,A,{color:'#9d9582',w:1.1,a:.45});M.lines(c,A.map(p=>p.map(([x,y])=>[x+1.2,y+1.6])),{color:'#ffffff',w:1.3,a:.8})}});g.add(n);return n};
 core(L,-1);core(R,1);
 const X1=296,X2=784,Y1=950,k1=.92;
 siteAt(L,{x0:X1,y0:Y1,k:k1,o:0,b:0,cold:true,R:y=>tear(y)-wL(y),seed:5});
 siteAt(R,{x0:X2,y0:Y1,k:k1,d:-1,o:1,b:1,R:y=>tear(y)+wR(y),seed:9});
 const am1=amalgam();am1.set(-1,{x:X1,y:Y1+cutAt(0,0)*k1,rot:cutRot(0),s:k1});L.add(am1);
 const cp1=creamPlug();cp1.set(-1,{x:X2,y:Y1+cutAt(1,0)*k1,s:k1});R.add(cp1);
 // tape: it was only ever tape that held the two halves together
 const tapeS=(w,h,L0,R0,sd)=>{const r=rng(sd),e=(x,ragged,dir)=>[...Array(11)].map((_,i)=>[x+(ragged?(r()-.5)*22:(i&1?0:9)*dir),-h/2+h*i/10]);return[[...e(-w/2,L0,-1).reverse(),...e(w/2,R0,1)]]};
 const tape=(w,h,L0,R0,o={})=>S.paper(tapeS(w,h,L0,R0,o.seed||3),{color:'#e9b53c',to:'#b97a17',lift:7,thick:1.6,rough:.8,px:0,py:0,plies:0,paint:c=>{M.foil(c,-w/2-20,-h/2,w+40,h,{a:.62,angle:-24});const r=rng((o.seed||3)+8);for(let i=0;i<7;i++){const x=(r()-.5)*w,q=(r()-.5)*26;M.lines(c,[[[x,-h/2],[x+q*.4,-h*.1],[x+q,h/2]]],{color:'rgba(110,60,6,.6)',w:1.4,a:.5,emboss:.5})}c.fillStyle='rgba(255,240,190,.28)';c.fillRect(-w,-h/2,2*w,4);c.fillStyle='rgba(80,40,0,.22)';c.fillRect(-w,h/2-5,2*w,5)},...o});
 const tFm=S.at('b1','famous'),tPu=B.b1.t0+.04;
 const tpR=tape(134,62,true,false,{seed:7}).set(-1,{x:602,y:1166,rot:-5}).show(t1),tpL=tape(152,62,false,true,{seed:4}).set(-1,{x:486,y:1176,rot:-5}).show(t1);R.add(tpR);L.add(tpL);
 const tuR=tape(138,58,true,false,{seed:17}).set(-1,{x:613,y:706,rot:3}).show(tFm),tuL=tape(128,58,false,true,{seed:14}).set(-1,{x:480,y:699,rot:3}).show(tFm);R.add(tuR);L.add(tuL);
 // whole strips until they snap: the upper one on 'famous', the lower one on 'never'
 const twU=tape(262,58,false,false,{seed:21,order:22,z:4}).set(-1,{x:549,y:702.5,rot:3}).to(tPu,{sx:1.045},.3,'back').to(tFm-.34,{sx:1.085},.33,'in').hide(tFm),twD=tape(262,62,false,false,{seed:24,order:22,z:4}).set(-1,{x:540,y:1171,rot:-5}).to(tFm,{sx:1.025},.3,'back').to(t1-.4,{sx:1.07},.39,'in').hide(t1);S.sfx(tFm,'snip',.8);S.sfx(tFm+.03,'tear',.6);
 // gloved thumbs hold the picture and pull it apart
 const thumb=o=>S.paper([sm([[-330,-70],[-240,-62],[-168,-52],[-118,-50],[-70,-55],[-30,-46],[-6,-24],[2,2],[-6,28],[-30,46],[-76,54],[-124,50],[-176,58],[-246,78],[-330,96]])],{px:0,py:0,color:'#5d8ce2',to:'#1d3a80',lift:36,thick:10,rough:.5,rim:1.4,plies:0,z:30,res:1.3,paint:c=>{
  let g=c.createLinearGradient(0,-60,0,70);g.addColorStop(0,'rgba(214,232,255,.5)');g.addColorStop(.3,'rgba(214,232,255,.10)');g.addColorStop(.62,'rgba(8,18,56,.05)');g.addColorStop(1,'rgba(6,12,44,.62)');c.fillStyle=g;c.fillRect(-340,-90,360,200);
  // the nail under stretched nitrile
  M.cut(c,G.tf(G.rrect(-64,-27,60,47,21),{x:0,y:0,rot:2}),{color:'#86adf0',to:'#4a76cc',lift:3.5,rough:.3,rim:1.6,paint:q=>{const h=q.createLinearGradient(-60,-26,-10,16);h.addColorStop(0,'rgba(255,255,255,.62)');h.addColorStop(.4,'rgba(255,255,255,.08)');h.addColorStop(1,'rgba(10,24,70,.3)');q.fillStyle=h;q.fillRect(-70,-34,70,60)}});
  // creases over the joint, folds of the glove running back
  const A=[[-128,34],[-140,40],[-153,36],[-117,24],[-166,28]].map(([x,h],i)=>sm([[x-4,-h],[x+5,-h*.3],[x+4,h*.35],[x-6,h]]));A.push(sm([[-196,-46],[-228,-20],[-262,-14],[-330,-22]]),sm([[-190,40],[-226,24],[-270,30],[-330,24]]),sm([[-212,8],[-256,6],[-330,-2]]),sm([[-84,40],[-110,44],[-134,36]]));
  M.lines(c,A,{color:'#0f2560',w:3.2,a:.62,emboss:.75,taper:true});
  stroke(c,sm([[-320,-52],[-240,-48],[-168,-39],[-118,-38],[-72,-43],[-36,-36]]),7,'rgba(232,244,255,.4)')},...o});
 const thL=thumb({}).set(-1,{x:140,y:936,rot:14,s:1.28}),thR=thumb({}).set(-1,{x:930,y:790,rot:-12,sx:-1,s:1.28});L.add(thL);R.add(thR);
 for(const n of[thL,thR])n.to(tPu-.16,{s:1.22},.15,'io').to(tPu,{s:1.29},.3,'back').to(tFm-.2,{s:1.25},.18,'io').to(tFm+.02,{s:1.28},.3,'back').to(t1-.34,{s:1.23},.3,'io').to(t1+.02,{s:1.28},.3,'back');
 const tagL=S.tag('old way',{size:42,color:'#33446b',ink:'enamel',x:X1+6,y:1246,rot:-2,lift:12}),tagR=S.tag('microsurgery',{size:42,color:'gold',x:X2-12,y:1246,rot:2,lift:12});L.add(tagL);R.add(tagR);
 // in front: draped cloth, dark, cut by the edges
 const drape=(d,o={})=>{const f=x=>d<0?x:1080-x,P0=[[-120,1150],[-20,1178],[40,1246],[84,1262],[128,1322],[188,1350],[232,1404],[300,1436],[330,1500],[-120,1500]].map(([x,y])=>[f(x),y]);return S.paper([[...sm(P0.slice(0,8)),...P0.slice(8)]],{color:'#1f6a70',to:'#0c2c38',lift:34,thick:6,rough:1.6,z:54,order:41,plies:0,paint:c=>{const A=[];for(let i=0;i<7;i++){const x0=-110+i*44;A.push(sm([[f(x0),1110],[f(x0+16+i*6),1240],[f(x0+20+i*14),1340],[f(x0+44+i*22),1500]]))}A.forEach((p,i)=>{c.save();c.shadowColor='rgba(2,10,20,.8)';c.shadowBlur=16;c.shadowOffsetX=7*(d<0?1:-1);stroke(c,p,13-i*.6,i%2?'#17565d':'#2a7f84');c.restore();stroke(c,p.map(([x,y])=>[x-3,y-2]),2.4,'rgba(190,240,236,.34)')})},...o})};
 const f1=[drape(-1),drape(1)];
 // the join gives way
 L.set(-1,{rot:-.3});R.set(-1,{rot:.3});L.sway({rot:.09,period:6.2});R.sway({rot:.09,period:6.2,phase:.5});L.to(tPu,{rot:-.82,x:-2},.3,'back').to(tFm,{rot:-1.7,x:-4},.4,'back');R.to(tPu,{rot:.82,x:2},.3,'back').to(tFm,{rot:1.7,x:4},.4,'back');S.sfx(tPu,'tear',.3);
 const glowR=S.glow({x:X2,y:900,r:430,color:'#ffcf7a',a:0,order:22});glowR.to(t94,{a:.42},.45,'soft').to(t1,{a:.26},.5);R.to(t94,{s:1.022},.4,'back');S.sfx(t94,'tap',.35);
 L.to(t1,{rot:-3.1,x:-10},.42,'back').to(tH,{rot:-4,x:-18},.6,'soft');R.to(t1,{rot:3.1,x:10,s:1},.42,'back').to(tH,{rot:4,x:18},.6,'soft');S.sfx(t1,'tear',1);S.sfx(tH,'thud',.5);
 tuR.to(tFm,{rot:19},.5,'back').to(t1,{rot:27},.5,'back');tuL.to(tFm,{rot:-9},.5,'back').to(t1,{rot:-15},.5,'back');tpR.to(t1+.05,{rot:9},.5,'back');tpL.to(t1+.05,{rot:-13},.5,'back');
 {const r=rng(77);for(let i=0;i<22;i++){const e=i>15,y=e?640+(i-16)*34+r()*20:600+i*42+r()*30,q=(5+r()*9)*(e?.8:1),t=(e?tFm+.02+(i-16)*.03:t1+.02+i*.022),n=S.paper(G.blob(0,0,q*1.4,q,{seed:i+2,amp:.5}),{color:i%3?'#fbf6e8':i%2?'#e6c88e':'#aab1bf',lift:16,thick:1.4,rough:1,px:0,py:0,order:24,z:20});n.set(-1,{x:tear(y),y}).show(t).to(t,{x:tear(y)+(r()-.5)*150},1.2,'out').to(t,{y:y+520+r()*300,rot:(r()-.5)*900},1.15+r()*.5,'in').hide(t+1.7)}}
 for(const n of[L,R,back1,glowR,...f1])n.hide(b2+.5);
 S.coverAt=tH+.75;

 // ================================================================== shot 2: the two halves measured. 100% = 660 px from y 1325
 const Y0=1325,P1=6.6,tM=S.at('b2','meta-analysis'),t59=S.at('b2','59%'),t92=S.at('b2','94%'),tMi=S.at('b2','microsurgery'),b3=B.b3.t0,OUT2=S.at('b3','numbers');
 const g2=S.group({order:19});g2.show(b2-.25);
 const back2=S.paper(G.rect(-140,430,1360,1010),{color:'#f0b65c',to:'#0f1b38',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{c.fillStyle='#13224a';c.fillRect(-140,430,1360,1010);const g=c.createRadialGradient(560,800,30,560,800,620);g.addColorStop(0,'rgba(255,214,130,1)');g.addColorStop(.3,'rgba(232,142,52,.92)');g.addColorStop(.62,'rgba(120,58,60,.55)');g.addColorStop(.9,'rgba(19,34,74,0)');c.fillStyle=g;c.fillRect(-140,430,1360,1010)}});
 const screenS=()=>{const q=M.cells(-140,430,1360,1010,104,21,{strut:27,jit:.95});return G.add(G.rect(-160,420,1400,1040),...q.map(e=>[e.q]))};
 const wall=S.paper(screenS(),{color:'#1d3260',to:'#0b1533',lift:20,thick:7,rough:.6,rim:1.2,plies:0,sh:.8,paint:c=>{const g=c.createRadialGradient(560,800,60,560,800,640);g.addColorStop(0,'rgba(120,120,170,.22)');g.addColorStop(1,'rgba(4,8,26,.55)');c.fillStyle=g;c.fillRect(-160,420,1400,1040)}});
 const wires=free([-60,640,1140,1330],c=>{for(let q=0;q<=100;q+=10)M.lines(c,[[[-60,Y0-q*P1],[1140,Y0-q*P1]]],{color:q%50?'#c99a3e':'#ffdf8f',w:q%50?1.8:3.4,a:q%50?.5:.95,emboss:.2})},{lift:9,tex:.1});
 const gapGlow=S.glow({x:540,y:Y0-76.5*P1,r:330,color:'#ffd071',a:.25});g2.add(back2,wall,wires,gapGlow);
 // brass rule between them
 const ruler=(lo,hi)=>{const g=S.group({}),n=S.paper(G.rrect(488,618,104,760,10),{color:'#d9a63a',to:'#8a5a16',lift:16,thick:6,rough:.3,plies:0,paint:c=>{M.foil(c,488,618,104,760,{a:.6,angle:-16});M.cut(c,G.rrect(497,626,86,760,6),{color:'#e3b650',to:'#a87322',lift:3,rough:.2,paint:q=>M.foil(q,497,626,86,760,{a:.42,angle:22})});
  const A=[],Bq=[];for(let q=0;q<=100;q++){const y=Y0-q*P1,l=q%10?q%5?10:16:25;A.push([[499,y],[499+l,y]]);Bq.push([[581,y],[581-l,y]])}M.lines(c,[...A,...Bq],{color:'#3a2006',w:1.7,a:.9,emboss:.55});}});
  // the part of the rule between the two results lights up
  const lit=S.paper(G.rect(497,Y0-hi*P1,86,(hi-lo)*P1),{color:'#ffeeb8',to:'#ffc247',lift:3,thick:1,rough:0,plies:0,dir:'up',paint:c=>{const A=[];for(let q=Math.ceil(lo);q<=hi;q++){const y=Y0-q*P1,l=q%10?q%5?10:16:25;A.push([[499,y],[499+l,y]],[[581,y],[581-l,y]])}M.lines(c,A,{color:'#5a3206',w:1.8,a:.95})}});
  const figs=free([500,630,580,1230],c=>{c.textAlign='center';c.font=font(34,700);for(let q=20;q<=100;q+=20){const y=Y0-q*P1+12;c.fillStyle='rgba(255,242,204,.7)';c.fillText(q,541,y+1.4);c.fillStyle='#3a2006';c.fillText(q,540,y)}},{shadow:0,lift:0,tex:0});
  lit.set(-1,{wipe:0});g.add(n,lit,figs);g.lit=lit;return g};
 const rule2=ruler(59,94),gapLit=rule2.lit;gapLit.to(t92+.1,{wipe:1},.35,'out');g2.add(rule2);
 gapGlow.to(t92+.1,{a:.85},.4,'soft');
 // a torn half as a column: its clean top edge is the reading
 const column=(d,o)=>{const g=S.group({}),X=x=>d>0?x:1080-x,te=y=>452+tn((y+300)/110+(d>0?0:40))*13+tn2(y/31+(d>0?0:9))*8,H2=720,cold=d>0;
  const slab=S.paper([[[X(60),0],...ys(y=>X(te(y)+9),0,H2,6),[X(60),H2]]],{color:'#fbf7ec',to:'#cfc8b6',lift:26,thick:7,rough:.5,plies:0,paint:c=>{const r=rng(d+9),A=[];for(let i=0;i<230;i++){const y=r()*H2,x=X(te(y)+6-r()*16),l=5+r()*12,q=(r()-.5)*1.5;A.push([[x,y],[x+d*l*Math.cos(q),y+l*Math.sin(q)]])}M.lines(c,A,{color:'#9d9582',w:1.1,a:.5});
   M.cut(c,[[[X(66),6],...ys(y=>X(te(y)-5),6,H2,8),[X(66),H2]]],{color:cold?'#26365a':'#3d2523',to:cold?'#111a33':'#1c0f16',lift:0,rough:.4})}});
  g.add(slab);const W2=quad(Math.min(X(66),X(486)),6,Math.max(X(66),X(486)),H2);
  siteTall(g,{x0:X(212),y0:o?150:180,k:.56,d,o,b:o,cold,seed:o?9:5,win:W2,R:y=>X(te(y)-5)});
  if(o){const p=creamPlug();p.set(-1,{x:X(212),y:150+cutAt(1,0)*.56,s:.56});g.add(p)}else{const p=amalgam();p.set(-1,{x:X(212),y:180+cutAt(0,0)*.56,rot:cutRot(0),s:.56});g.add(p)}
  // bright cut along the exact top
  g.add(S.paper(G.rect(Math.min(X(58),X(te(0)+9)),-4,Math.abs(te(0)+9-58),9),{color:cold?'#dfe8f6':'#ffe39a',to:cold?'#a9b9d4':'#f0b83f',lift:4,thick:1.5,rough:.3}));return g};
 const colL=column(1,0),colR=column(-1,1);g2.add(colL,colR);
 const hgt=v=>Y0-v*P1;colL.set(-1,{y:hgt(0)+30}).to(tM-.1,{y:hgt(59)},.85,'back');colR.set(-1,{y:hgt(0)+30}).to(tM+.12,{y:hgt(94)},1.05,'back');S.sfx(tM-.1,'slide',.6);S.sfx(tM+.75,'thud',.5);S.sfx(tM+1.1,'thud',.6);
 // the stage edge they stand behind
 const ledge=S.paper(G.rect(-140,Y0,1360,190),{color:'#1c2c4e',to:'#0c1630',lift:22,thick:0,rough:.5,plies:0,sh:.8,paint:c=>{M.cut(c,G.rect(-140,Y0,1360,16),{color:'#5a7090',to:'#34486c',lift:5,rough:.5});M.cut(c,G.rect(-140,Y0+16,1360,7),{color:'#e9bc55',to:'#a87420',lift:2,rough:.3})}});g2.add(ledge);
 const num=(t,x,y,size,col,o={})=>S.text(t,{x,y,size,color:col,thick:9,lift:16,edge:o.edge,weight:800,tex:.3,...o});
 const n59=num('59%',258,1246,186,'#eef3fb',{edge:'#4c5f86',to:'#b6c4dd'}),n94=num('94%',824,1246,186,'#ffd566',{edge:'#8a4f0c',to:'#eda52c'});g2.add(n59,n94);
 n59.from(t59-.06,{s:1.7,y:'-=90'},.26,'in');S.sfx(t59+.18,'thud',.9);colL.to(t59+.18,{y:'+=5'},.05,'out').to(t59+.25,{y:'-=5'},.3,'spring');
 n94.from(t92-.06,{s:1.7,y:'-=90'},.26,'in');S.sfx(t92+.18,'thud',1);colR.to(t92+.18,{y:'+=5'},.05,'out').to(t92+.25,{y:'-=5'},.3,'spring');
 const spot=S.glow({x:824,y:870,r:470,color:'#ffcb74',a:0});spot.to(tMi,{a:.5},.5,'soft');g2.add(spot);
 const spotC=S.glow({x:258,y:1080,r:360,color:'#a9c4f2',a:0});spotC.to(S.at('b2','traditional'),{a:.42},.5,'soft').to(tMi,{a:.12},.5);g2.add(spotC);
 // surgical drapes for curtains
 const curtain=(d,o={})=>{const X=x=>d<0?x:1080-x,n=S.paper([[[X(-140),420],...ys(y=>X(lerp(74,26,Math.sin((y-420)/760*Math.PI*.5))+(y>1180?(y-1180)*.16:0)),420,1500,20),[X(-140),1500]]],{color:'#1f6a70',to:'#0a2530',lift:40,thick:7,rough:1.4,z:58,order:39,plies:0,paint:c=>{for(let i=0;i<6;i++){const p=sm([[X(-130+i*42),420],[X(-126+i*36),760],[X(-128+i*31),1080],[X(-120+i*40),1500]]);c.save();c.shadowColor='rgba(2,10,20,.85)';c.shadowBlur=18;c.shadowOffsetX=9*(d<0?1:-1);stroke(c,p,15-i,i%2?'#154f56':'#2c8287');c.restore();stroke(c,p.map(([x,y])=>[x-4,y]),2.4,'rgba(190,240,236,.3)')}},...o});return n};
 const cu=[curtain(-1),curtain(1)];cu.forEach((n,i)=>n.from(b2+.1,{x:i?'+=220':'-=220'},.6,'soft'));
 g2.to(OUT2,{y:-980},.7,'io').hide(OUT2+.75);cu.forEach(n=>n.to(OUT2,{y:-1350},.7,'io').hide(OUT2+.75));
 L.to(b2-.12,{x:'-=760',rot:-11},.5,'in');R.to(b2-.12,{x:'+=760',rot:11},.5,'in');f1.forEach((n,i)=>n.to(b2-.12,{x:i%2?'+=420':'-=420'},.45,'in'));glowR.to(b2-.12,{a:0},.2);S.sfx(b2-.12,'whoosh',.7);back1.hide(b2-.12);

 // ================================================================== shot 3: the archive below. 12 volumes, 9 volumes, nothing on the stand
 const tSep=S.at('b3','separate'),tSt=S.at('b3','stacks'),tNo=S.at('b3','none'),b4=B.b4.t0,Y3=1318;
 const g3=S.group({order:18});g3.set(-1,{y:980}).show(OUT2-.05).to(OUT2,{y:0},.7,'io');S.sfx(OUT2,'whoosh',.6);
 const drawers=S.paper(G.rect(-140,360,1360,1100),{color:'#5a3a26',to:'#24140d',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{const r=rng(8);for(let j=0;j<9;j++)for(let i=0;i<8;i++){const x=-56+i*152,y=1318-(j+1)*104;M.hole(c,G.rrect(x+2,y+2,148,100,5),{color:'#1b0e08',depth:6,rough:.4});M.cut(c,G.rrect(x+7,y+7,138,90,5),{color:mix('#7a5034','#5b3822',r()),to:'#3b2215',lift:4,rough:.6,paint:q=>{const A=[];for(let k=0;k<5;k++){const yy=y+14+k*18+r()*6;A.push(sm([[x,yy],[x+50,yy+r()*6-3],[x+100,yy+r()*6-3],[x+150,yy]]))}M.lines(q,A,{color:'#2b160b',w:1.5,a:.4,emboss:.18})}});
   M.cut(c,G.rrect(x+44,y+22,64,30,4),{color:'#d3a03c',to:'#8a5a16',lift:3,rough:.2});M.hole(c,G.rect(x+50,y+27,52,20),{color:'#efe3c6',to:'#cdbd97',depth:3,rough:.2});M.lines(c,[[[x+56,y+34],[x+56+22+r()*18,y+34]],[[x+56,y+40],[x+56+12+r()*20,y+40]]],{color:'#5c4a30',w:2,a:.7});
   M.cut(c,G.arc(x+76,y+66,9,15,0,180),{color:'#e2b04a',to:'#8a5a16',lift:4,rough:.1})}
  const g=c.createRadialGradient(540,820,120,540,820,760);g.addColorStop(0,'rgba(255,206,120,.18)');g.addColorStop(.5,'rgba(20,8,4,.3)');g.addColorStop(1,'rgba(8,4,10,.78)');c.fillStyle=g;c.fillRect(-140,360,1360,1100)}});g3.add(drawers);
 // niche with an empty stand under a lamp
 const arch=(x0,x1,top,bot)=>{const r=(x1-x0)/2,cx=(x0+x1)/2,p=[[x0,bot]];for(let a=180;a<=360;a+=6)p.push([cx+r*Math.cos(a*RAD),top+r+r*Math.sin(a*RAD)]);p.push([x1,bot]);return[p]};
 const niche=S.paper(G.add(G.rect(330,430,420,900),arch(400,680,660,1340)),{color:'#8a5c3a',to:'#4a2c1a',lift:22,thick:8,rough:.5,plies:0,paint:c=>{M.cut(c,G.add(arch(352,728,612,1340),arch(400,680,660,1340)),{color:'#a9713f',to:'#5e3a22',lift:7,rough:.5});for(let a=184;a<=356;a+=11.5){const q=a*RAD;M.lines(c,[[[540+144*Math.cos(q),800+144*Math.sin(q)],[540+184*Math.cos(q),800+184*Math.sin(q)]]],{color:'#2b160b',w:3,a:.65,emboss:.3})}M.lines(c,[arch(390,690,650,1340)[0]],{color:'#e9b84e',w:4,a:.9})}});
 const nicheIn=S.paper(arch(394,686,654,1340),{color:'#3a2418',to:'#1a0e0a',lift:0,shadow:0,thick:0,rough:0,rim:0,plies:0,paint:c=>{for(let i=0;i<4;i++)M.hole(c,arch(400+i*17,680-i*17,662+i*22,1340),{color:['#5c3b28','#48301f','#3a2519','#2d1c14'][i],to:'#160c0a',depth:10,rough:.5});const g=c.createLinearGradient(0,690,0,1300);g.addColorStop(0,'rgba(255,214,130,.62)');g.addColorStop(.6,'rgba(255,190,96,.16)');g.addColorStop(1,'rgba(255,190,96,0)');c.fillStyle=g;c.fillRect(394,654,292,690)}});
 g3.add(nicheIn,niche);
 const board=S.paper(G.rect(-140,Y3,1360,190),{color:'#4c2d1b',to:'#1d100a',lift:20,thick:0,rough:.5,plies:0,sh:.8,paint:c=>{M.cut(c,G.rect(-140,Y3,1360,18),{color:'#b98350',to:'#7c5230',lift:5,rough:.6,paint:q=>{const r=rng(3),A=[];for(let i=0;i<40;i++){const x=-140+r()*1360,y=Y3+3+r()*12;A.push([[x,y],[x+60+r()*120,y+1]])}M.lines(q,A,{color:'#5a3518',w:1.2,a:.5})}});M.cut(c,G.rect(-140,Y3+18,1360,6),{color:'#e9bc55',to:'#a87420',lift:2,rough:.3})}});
 // bound volumes, all the same thickness
 const TH=42,vol=(w,col,sd)=>{const r=rng(sd*7+3),wm=sd>=70,ink=wm?'#4a2204':'ink';return S.paper(G.rrect(-w/2,-TH,w,TH-1.5,10),{px:0,py:0,color:col,to:mix(col,ink,.3),lift:7,thick:3,rough:.7,plies:0,seed:sd,paint:c=>{const g=c.createLinearGradient(0,-TH,0,0);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(.28,'rgba(255,255,255,.34)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,wm?'rgba(74,30,0,.5)':'rgba(6,10,30,.5)');c.fillStyle=g;c.fillRect(-w/2,-TH,w,TH);
   for(const u of[-.44,-.3,.3,.44]){const x=u*w;M.cut(c,G.rrect(x-6,-TH-2,12,TH+4,4),{color:mix(col,'white',.12),to:mix(col,ink,.36),lift:3,rough:.2});M.lines(c,[[[x-11,-TH],[x-11,0]],[[x+11,-TH],[x+11,0]]],{color:'#ffe6a0',w:1.8,a:.85})}
   const px=-.37*w;M.cut(c,G.rrect(px-17,-TH+7,34,TH-15,2),{color:mix(col,ink,.62),to:mix(col,ink,.75),lift:1.5,rough:.2});M.lines(c,[[[px-11,-TH+15],[px+4+r()*7,-TH+15]],[[px-11,-TH+22],[px+r()*9,-TH+22]]],{color:'#ffe6a0',w:2,a:.9});
   const qx=.37*w;M.foil(c,qx-16,-TH,32,TH,{a:.5});c.fillStyle='rgba(255,230,160,.9)';c.beginPath();c.arc(qx,-TH/2,5.5,0,7);c.fill();M.lines(c,[[[-.2*w,-TH*.5],[.2*w,-TH*.5]]],{color:'#ffe6a0',w:1.4,a:.5})}})};
 const pile=(n,cx,cols,sd)=>{const g=S.group({}),r=rng(sd),a=[];for(let i=0;i<n;i++){const v=vol(352+Math.round(r()*18),cols[Math.floor(r()*cols.length)],sd+i);v.set(-1,{x:(r()-.5)*16,y:Y3-i*TH,rot:(r()-.5)*.7});a.push(v)}g.add(...a);g.vols=a;g.set(-1,{x:cx});return g};
 const pA=pile(12,214,['#8ea6cc','#7a92ba','#a3b7d6','#6b82ab'],40),pB=pile(9,866,['#f2ba3a','#e3a42c','#f8cb58','#d6932a'],70);g3.add(pA,pB,board);
 pA.set(-1,{x:354}).to(tSep,{x:214},.55,'back');pB.set(-1,{x:726}).to(tSep,{x:866},.55,'back');S.sfx(tSep,'slide',.8);
 [...pA.vols.map((v,i)=>[v,i,-1]),...pB.vols.map((v,i)=>[v,i,1])].forEach(([v,i,d])=>{const t=tSt+.02+i*.045;v.to(t,{x:'+='+d*17,rot:'+='+d*.8},.14,'out').to(t+.15,{x:'-='+d*17,rot:'-='+d*.8},.3,'spring')});
 // number plates screwed on: first the famous results, then what is really behind them
 const plate=(t,cold,sz=132)=>S.paper(G.rrect(-122,-84,244,168,18),{px:0,py:0,color:cold?'#2c3f68':'#f0bd4a',to:cold?'#152142':'#b97a1b',lift:17,thick:6,rough:.4,plies:0,paint:c=>{if(!cold)M.foil(c,-122,-84,244,168,{a:.5});M.lines(c,[G.rrect(-110,-72,220,144,11)[0].concat([G.rrect(-110,-72,220,144,11)[0][0]])],{color:cold?'#b9cbea':'#6b3d08',w:2.6,a:.8});for(const[x,y]of[[-98,-60],[98,-60],[-98,60],[98,60]]){M.cut(c,G.ellipse(x,y,7),{color:cold?'#c9d6ec':'#ffe7a8',to:cold?'#6f83ab':'#9a6412',lift:2,rough:0});M.lines(c,[[[x-4,y-3],[x+4,y+3]]],{color:'#1a1420',w:1.8,a:.8})}
  c.textAlign='center';c.font=font(sz,800);const y=sz*.36;c.fillStyle=cold?'rgba(4,10,30,.75)':'rgba(255,240,196,.75)';c.fillText(t,cold?0:1.6,y+(cold?-2.5:2.6));c.fillStyle=cold?'#eaf1fd':'#3d2004';c.fillText(t,0,y)}});
 const yP=1128,plates=[[pA,true,'59%','12'],[pB,false,'94%','9']].map(([g,cold,a,b])=>{const f=plate(a,cold,84),k=plate(b,cold,146);f.set(-1,{y:yP});k.set(-1,{y:yP});g.add(f,k);f.to(tSt,{flip:90},.16,'in').hide(tSt+.16);k.show(tSt+.16).set(-1,{flip:-90}).to(tSt+.16,{flip:0},.34,'back');return[f,k]});S.sfx(tSt+.05,'flip',.8);S.sfx(tSt+.2,'tap',.6);
 // the stand
 const stand=free([430,1120,650,1330],c=>{M.cut(c,[[[474,1158],[606,1158],[596,1186],[588,1318],[492,1318],[484,1186]]],{color:'#e7d6b2',to:'#a98a5c',lift:0,rough:.5,paint:q=>{for(let i=0;i<5;i++)M.lines(q,[[[500+i*20,1192],[502+i*19,1300]]],{color:'#7e623a',w:4,a:.5,emboss:.6})}});M.cut(c,G.rrect(452,1138,176,24,5),{color:'#f7ebcd',to:'#cdb083',lift:6,rough:.4});M.cut(c,G.rrect(476,1296,128,24,4),{color:'#f0dfba',to:'#b59663',lift:5,rough:.4})},{lift:14});g3.add(stand);
 const ghost=free([-104,-60,104,10],c=>{c.save();c.setLineDash([15,10]);c.lineWidth=4.5;c.lineCap='round';c.strokeStyle='#ffe9b4';trace(c,G.rrect(-92,-50,184,46,10));c.stroke();c.restore();c.fillStyle='rgba(160,190,235,.30)';c.fillRect(-88,-46,88,38);c.fillStyle='rgba(255,205,90,.30)';c.fillRect(0,-46,88,38)},{lift:12,shadow:0,tex:0});ghost.set(-1,{x:540,y:1116}).from(tSep+.35,{a:0,y:'-=60'},.3,'soft').sway({y:5,period:1.3}).to(tNo-.12,{y:'+=0'},.01);ghost.exit(tNo-.1,{y:'+=26',a:0,s:.7},.18,'in');g3.add(ghost);
 const zero=num('0',540,1066,190,'#fff6df',{edge:'#8f6a3a',to:'#e2c48c'});zero.from(tNo,{y:'-=330'},.3,'in');S.sfx(tNo+.28,'thud',1);g3.add(zero);zero.to(tNo+.3,{sy:.93,sx:1.04},.06,'out').to(tNo+.36,{sy:1,sx:1},.3,'spring');
 const bothT=S.tag('in both',{size:36,color:'#f3e3bf',ink:'#3d2004',x:540,y:1246,lift:8,r:8});bothT.show(tSep+.02);g3.add(bothT);g3.add(pA,pB,board);
 // lamp over nothing
 const lamp=S.group({px:540,py:380});lamp.add(free([440,360,640,700],c=>{M.lines(c,[[[540,360],[540,596]]],{color:'#1a0f0a',w:6});M.cut(c,'M512 590 L568 590 L574 612 L506 612Z',{color:'#e2b04a',to:'#8a5a16',lift:4,rough:.2});M.cut(c,'M508 606 C500 636 462 650 448 684 L632 684 C618 650 580 636 572 606Z',{color:'#2f8f6d',to:'#0f4236',lift:5,rough:.4,paint:q=>{M.foil(q,448,600,184,90,{a:.4,angle:10})}});M.cut(c,G.ellipse(540,684,92,10),{color:'#fff3c8',to:'#ffd27a',lift:0,rough:0})},{lift:18}));lamp.sway({rot:1.1,period:4.4});
 const cone=S.dyn((c,t)=>{const g=c.createLinearGradient(0,684,0,1150);g.addColorStop(0,'rgba(255,226,150,.50)');g.addColorStop(1,'rgba(255,214,130,0)');c.globalCompositeOperation='screen';c.fillStyle=g;c.beginPath();c.moveTo(452,686);c.lineTo(628,686);c.lineTo(690,1160);c.lineTo(390,1160);c.closePath();c.fill();c.globalCompositeOperation='source-over'},{});lamp.add(cone);g3.add(lamp);
 // uprights of the shelf in front
 const post=(d)=>{const X=x=>d<0?x:1080-x;return S.paper([[[X(-160),380],[X(26),380],[X(26),1500],[X(-160),1500]]],{color:'#3a2216',to:'#120a08',lift:38,thick:8,rough:.8,z:52,order:39,plies:0,paint:c=>{for(let i=0;i<3;i++)M.lines(c,[[[X(8-i*22),380],[X(8-i*22),1500]]],{color:'#080404',w:7,a:.7,emboss:.22});M.lines(c,[[[X(20),380],[X(20),1500]]],{color:'#e9b84e',w:2.6,a:.7})}})};
 const po=[post(-1),post(1)];po.forEach(n=>n.set(-1,{y:1500}).show(OUT2-.05).to(OUT2,{y:0},.7,'io'));

 // ================================================================== shot 4: one colossal root end, converted step by step, then through the eyepiece
 const tW=S.at('b4','smaller'),tBv=S.at('b4','shallower'),tU=S.at('b4','ultrasonic'),tHi=S.at('b4','high'),tAm=S.at('b4','no'),b5=B.b5.t0,X4=600,Y4=1062,K4=1.42;
 const param=(fn,mk,steps=12)=>{const n=mk(0),c={};n.bakeAt=m=>{const i=Math.round(clamp(m)*steps);if(!c[i]){if(i){const q=mk(i/steps);S.nodes.pop();c[i]=q.bake()}else c[0]=n.bake()}return c[i]};return n};
 const A4=anat(700),W4=quad(-22,446,1102,1440),f4=s=>clipTo(G.tf(s,{x:X4,y:Y4,s:K4}),W4),p4=fn=>c=>{c.save();c.translate(X4,Y4);c.scale(K4,K4);fn(c);c.restore()},R4=()=>(1120-X4)/K4,T4=m=>q=>COLD(q,.52*(1-m));
 const g4=S.group({px:540,py:940,order:23});g4.show(b4-.3);pA.vols[8].to(b4-.46,{x:'+=74'},.18,'out');S.sfx(b4-.46,'slide',.5);
 const card=S.paper(G.rect(-40,428,1160,1030),{color:'#fbf7ec',to:'#d9cfb8',lift:30,thick:8,rough:.8,plies:0,paint:c=>{M.hole(c,G.rect(-22,446,1124,994),{color:'#1c2b4c',to:'#0b1228',depth:12,rough:.4,paint:q=>{const g=q.createRadialGradient(150,820,20,150,820,560);g.addColorStop(0,'rgba(96,128,190,.5)');g.addColorStop(1,'rgba(8,14,34,0)');q.fillStyle=g;q.fillRect(-40,428,1160,1030)}})}});
 // cheek and lifted flap at the left, behind everything that matters
 const flap4=S.paper(clipTo([sm([[-60,440],[60,440],[128,520],[156,640],[150,770],[122,900],[132,1040],[176,1180],[196,1310],[190,1450],[-60,1450]]).concat([[-60,1450]])],W4),{color:'#c4707f',to:'#6a2c44',lift:16,thick:9,rough:2,plies:0,paint:c=>{const e=sm([[60,440],[128,520],[156,640],[150,770],[122,900],[132,1040],[176,1180],[196,1310],[190,1450]]);band(c,e,34,['#f0b3b2','#d98892','#e9a3a4'],{lift:6});M.vessels(c,{from:[8,470],dir:84,len:260,w:11,color:'#8f2a3c',seed:9,depth:4,curl:.7,lift:2.5});M.vessels(c,{from:[40,1430],dir:-88,len:230,w:9,color:'#8f2a3c',seed:12,depth:4,curl:.8,lift:2.5});const r=rng(6);for(let i=0;i<240;i++){c.fillStyle=i&1?'rgba(110,24,44,.24)':'rgba(255,220,216,.3)';c.beginPath();c.ellipse(-20+r()*190,450+r()*990,2.4,1.7,0,0,7);c.fill()}}});
 g4.add(card,flap4);
 const floor4=param(0,m=>S.paper(f4(A4.cavity(m).concat([[[-hw(A4.sill(m))-GAP-6,A4.sill(m)],[hw(160)+GAP+6,60],[hw(700)+GAP+6,700],[-hw(700)-GAP-6,700]]])),{color:mix('#4a2620','#26324d',1-m),to:mix('#241019','#141c33',1-m),lift:16,thick:5,rim:0,rough:0,plies:0,paint:p4(A4.cavityPaint(m,T4(m),1-m))}));
 const bone4=param(0,m=>S.paper(f4(A4.boneS(m,R4)),{color:T4(m)('#efd39c'),to:T4(m)('#cfa462'),lift:22,thick:8,rough:1.6,plies:0,seed:88,paint:p4(A4.bonePaint(m,R4,T4(m),1-m,23))}));
 const root4=param(0,m=>S.paper(f4(A4.rootS(m)),{color:T4(m)('dentin'),lift:18,thick:7,rough:.8,plies:0,seed:89,paint:p4(A4.rootPaint(m,T4(m)))}));
 g4.add(floor4,bone4,root4);
 const amB=amalgam({res:1.6});amB.set(-1,{x:X4,y:Y4+cutAt(0,0)*K4,rot:cutRot(0),s:K4});g4.add(amB);
 for(const n of[floor4,bone4]){n.set(-1,{m:0}).to(tW+.12,{m:1},.62,'io')}root4.set(-1,{m:0}).to(tBv,{m:1},.6,'io');
 amB.to(tBv,{y:Y4+cutAt(1,0)*K4,rot:cutRot(1)},.6,'io');S.sfx(tW+.1,'slide',.9);S.sfx(tW+.7,'thud',.5);S.sfx(tBv,'snip',.8);S.sfx(tBv+.55,'tap',.6);
 // round bur, out; bent ultrasonic tip, in. Both work at 0,0
 const steelTube=(c,p,w,cols=['#e9f0f8','#93a2ba','#3e4c68'])=>{c.save();c.shadowColor='rgba(3,8,28,.55)';c.shadowBlur=12;c.shadowOffsetX=4;c.shadowOffsetY=7;stroke(c,p,w,cols[2]);c.restore();stroke(c,p.map(([x,y])=>[x-w*.05,y-w*.06]),w*.84,cols[1]);stroke(c,p.map(([x,y])=>[x-w*.15,y-w*.17]),w*.42,cols[0]);stroke(c,p.map(([x,y])=>[x-w*.2,y-w*.22]),w*.12,'#ffffff',.9)};
 const burHead=(c,R)=>{const g=c.createRadialGradient(-R*.35,-R*.4,R*.08,0,0,R*1.05);g.addColorStop(0,'#ffffff');g.addColorStop(.3,'#cbd6e4');g.addColorStop(.7,'#76859f');g.addColorStop(1,'#28334c');c.save();c.shadowColor='rgba(3,8,28,.6)';c.shadowBlur=14;c.shadowOffsetX=4;c.shadowOffsetY=8;c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.restore();c.save();c.beginPath();c.arc(0,0,R,0,7);c.clip();for(let i=-5;i<=5;i++){const x=i*R*.3,p=sm([[x-R*.34,-R*1.05],[x-R*.05+i*R*.05,-R*.35],[x+R*.05+i*R*.05,R*.35],[x+R*.34,R*1.05]]);stroke(c,p,R*.13,'rgba(18,26,48,.85)');stroke(c,p.map(([a,b])=>[a-R*.08,b-R*.03]),R*.05,'rgba(255,255,255,.85)')}c.restore();c.strokeStyle='rgba(10,16,34,.6)';c.lineWidth=2;c.beginPath();c.arc(0,0,R-1,0,7);c.stroke()};
 const burN=(R,len,o={})=>free([-R-70,-len-20,R+70,R+20],c=>{steelTube(c,[[0,-len],[0,-R*3.1]],R*.92);M.cut(c,G.rrect(-R*.62,-R*3.9,R*1.24,R*.5,6),{color:'#d8b25a',to:'#8a5f1c',lift:4,rough:.1});M.cut(c,[[[-R*.46,-R*3.2],[R*.46,-R*3.2],[R*.24,-R*.7],[-R*.24,-R*.7]]],{color:'#dfe7f1',to:'#5d6c88',lift:4,rough:.1,paint:q=>M.foil(q,-R*.5,-R*3.2,R,R*2.6,{a:.6,angle:8})});burHead(c,R)},{lift:28,tex:.12,...o});
 const usTip=(k,o={})=>{const P0=[[0,0],[0,-30],[-1,-62],[-4,-84],[-22,-106],[-60,-118],[-150,-126],[-260,-140],[-420,-170]].map(([x,y])=>[x*k,y*k]),P=sm(P0);return free([-440*k,-230*k,40*k,24*k],c=>{const W=t=>t<.16?13:t<.3?lerp(13,21,(t-.16)/.14):lerp(21,44,(t-.3)/.7),body=G.strip(P0,t=>W(t)*k);M.cut(c,body,{color:'#ffd873',to:'#a86a14',lift:8,rough:0,rim:1.6,paint:q=>{const n=P.length;q.lineCap='round';for(let i=1;i<n;i++){const t=i/n,w=W(t)*k;q.strokeStyle='rgba(110,58,4,.5)';q.lineWidth=w*.34;q.beginPath();q.moveTo(P[i-1][0]+w*.3,P[i-1][1]+w*.32);q.lineTo(P[i][0]+w*.3,P[i][1]+w*.32);q.stroke();q.strokeStyle='rgba(255,250,224,.9)';q.lineWidth=w*.2;q.beginPath();q.moveTo(P[i-1][0]-w*.2,P[i-1][1]-w*.24);q.lineTo(P[i][0]-w*.2,P[i][1]-w*.24);q.stroke()}
   const r=rng(5);for(let i=0;i<620*k;i++){const y=-r()*76*k+(r()-.5)*4*k,x=(r()-.5)*15*k,u=r();q.fillStyle=u>.62?'rgba(255,255,255,.92)':u>.3?'rgba(120,84,30,.6)':'rgba(214,226,240,.7)';q.beginPath();q.arc(x,y,.7+r()*1.5,0,7);q.fill()}}});
   M.cut(c,G.tf(G.rrect(-14,-30,28,60,6),{x:-262*k,y:-140*k,s:k,rot:9}),{color:'#fff0bd',to:'#b47a1e',lift:5,rough:.1});M.hole(c,G.ellipse(-6*k,-96*k,4.2*k),{color:'#4a2a06',depth:3,rough:0})},{lift:26,tex:.12,...o})};
 const bur4=burN(48,560,{z:40});bur4.set(-1,{x:X4-30,y:Y4-62,rot:-42});g4.add(bur4);bur4.from(b4+.12,{x:'-=330',y:'-=360'},.5,'soft');bur4.to(b4+.7,{x:'+=7',y:'+=7'},.5,'sine').to(b4+1.3,{x:'-=9',y:'-=9'},.7,'sine').to(tU-.14,{x:'-=520',y:'-=560',rot:'-=8'},.36,'in').hide(tU+.24);S.sfx(tU-.14,'whoosh',.5);
 const us4=usTip(1.62,{z:40});us4.set(-1,{x:X4,y:Y4+8,rot:0});g4.add(us4);us4.from(tU+.02,{x:'-=620',y:'-=150',rot:-10},.42,'soft');S.sfx(tU+.38,'tick',.8);
 for(let i=0;i<16;i++){const t=tU+.46+i*.055;us4.to(t,{x:X4+(i&1?-3.2:3.2)},.05,'sine')}
 const buzz=S.dyn((c,t)=>{const u=t-(tU+.44);if(u<0)return;c.lineCap='round';for(let i=0;i<3;i++){const q=(u*2.6+i/3)%1;c.strokeStyle=`rgba(255,232,160,${(1-q)*.8})`;c.lineWidth=4;for(const d of[-1,1]){c.beginPath();c.arc(0,-40,34+q*52,d>0?-.6:Math.PI-.6,d>0?.6:Math.PI+.6);c.stroke()}}},{z:41}).set(-1,{x:X4,y:Y4+20});g4.add(buzz);
 const tSv=S.at('b4','several'),tOc=S.at('b4','once'),w4=([x,y])=>[X4+x*K4,Y4+y*K4],amY=Y4+cutAt(0,0)*K4;
 const even=(p,n=90)=>{const d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const L=d[d.length-1];let k=1;return[...Array(n+1)].map((_,i)=>{const q=L*i/n;while(k<d.length-1&&d[k]<q)k++;const u=(q-d[k-1])/((d[k]-d[k-1])||1);return[lerp(p[k-1][0],p[k][0],u),lerp(p[k-1][1],p[k][1],u)]})};
 const amL=G.tf(G.svg('M-45 -8 C-30 -13 28 -12 45 -7 L36 22 C30 50 -30 52 -37 24Z'),{x:X4,y:amY,rot:cutRot(0),s:K4*1.07})[0];
 const thr=[sm(A4.crypt(0).map(w4)),[w4([-hw(cutL(0))-8,cutL(0)-4]),w4([hw(cutR(0))+8,cutR(0)-14])],[...Array(61)].map((_,i)=>[X4-30+54*Math.cos(i/60*TAU-1.4),Y4-62+54*Math.sin(i/60*TAU-1.4)]),amL.concat([amL[0]])].map(p=>even(p));
 const wire=I=>S.dyn((c,t)=>{const f=1-clamp((t-(tW-.02))/.22);if(t<tSv-.1||f<=0)return;c.lineCap=c.lineJoin='round';for(const i of I){const p=thr[i],t0=tSv-.05+i*.24,u=E.out(clamp((t-t0)/.42));if(u<=0)continue;const n=Math.max(2,Math.round(u*(p.length-1))+1),al=Math.max(1-.72*clamp((t-t0-.42)/.2),clamp((t-tOc+.05)/.1)),go=()=>{c.beginPath();for(let j=0;j<n;j++)j?c.lineTo(p[j][0],p[j][1]):c.moveTo(p[j][0],p[j][1]);c.stroke()};c.save();c.globalAlpha*=f*al;c.shadowColor='rgba(4,8,24,.75)';c.shadowBlur=9;c.shadowOffsetX=3;c.shadowOffsetY=6;c.strokeStyle='#e9a92c';c.lineWidth=8;go();c.shadowColor='rgba(255,206,96,.9)';c.shadowBlur=20;c.shadowOffsetX=c.shadowOffsetY=0;c.strokeStyle='#ffd76a';c.lineWidth=5.4;go();c.shadowColor='transparent';c.strokeStyle='#fffbe6';c.lineWidth=2;go();c.restore()}},{});
 const wBack=wire([0,1]),wFront=wire([2,3]);g4.add(wBack);g4.add(amB,bur4,us4,buzz,wFront);for(let i=0;i<4;i++)S.sfx(tSv+i*.24,'tick',.5);S.sfx(tOc,'tap',.6);
 g4.set(-1,{s:.036,x:-104,y:21,rot:5}).to(b4-.3,{s:1,x:0,y:0,rot:0},.58,'io').to(b4+.4,{s:1.045},b5-b4,'sine');S.sfx(b4-.3,'whoosh',.8);
 g3.hide(b4+.3);po.forEach(n=>n.hide(b4+.3));

 // the field of the microscope: the resected root end seen face on
 const FR=640,rootF=G.blob(6,8,322,384,{seed:4,amp:.035,lobes:4})[0],offF=q=>{const L=G.offset([rootF],q)[0];return L},seg=q=>[offF(q)];
 const field=S.group({order:44}),fieldS=S.paper(G.ellipse(0,0,FR+14,FR+14,180),{px:0,py:0,color:'#d9a672',to:'#8a4a34',lift:0,shadow:0,thick:0,rough:0,rim:0,plies:0,res:1.1,paint:c=>{const r=rng(3);
  // bone floor of the crypt, open marrow
  M.trabecle(c,G.ellipse(0,0,FR+20),{seed:44,pitch:92,open:.9,strut:.22,mid:'#a5573a',mid2:'#7a3429',deep:'#3c1218',keep:([x,y])=>Math.hypot((x-6)/402,(y-8)/466)>1});
  for(let i=0;i<9;i++){const a=i*40+r()*20;M.vessels(c,{from:[Math.cos(a*RAD)*650,Math.sin(a*RAD)*650],dir:a+180+(r()-.5)*50,len:120+r()*50,w:10,color:'#b3242c',seed:i+20,depth:3,curl:1.2,lift:3,a:.9})}
  // dense bone around the socket, then the ligament stained blue, then cementum
  M.cut(c,seg(66),{color:'#e6bd83',to:'#b98550',lift:12,rough:2});M.cut(c,seg(50),{color:'#f6dfae',to:'#d9ae6c',lift:7,rough:1.4});M.cut(c,seg(38),{color:'#fff0cd',to:'#e6c386',lift:5,rough:1});
  M.hole(c,seg(26),{color:'#1c3f86',to:'#12265c',depth:11,rough:.6});{const n=rootF.length,o1=offF(27),o0=offF(-1),A=[],Bq=[];for(let i=0;i<n;i++)for(let k=0;k<4;k++){const j=(i+1)%n,u=k/4,a=[lerp(o0[i][0],o0[j][0],u),lerp(o0[i][1],o0[j][1],u)],b=[lerp(o1[i][0],o1[j][0],u),lerp(o1[i][1],o1[j][1],u)],t=[-(b[1]-a[1])*.32,(b[0]-a[0])*.32];(k&1?A:Bq).push([a,[b[0]+t[0],b[1]+t[1]]])}M.lines(c,A,{color:'#7fb0f0',w:2.6,a:.95});M.lines(c,Bq,{color:'#3f74c8',w:2.4,a:.95})}
  M.cut(c,seg(0),{color:'#cda06a',to:'#8e6236',lift:9,rough:.7});for(let i=0;i<4;i++)M.lines(c,[seg(-5-i*5)[0].concat([seg(-5-i*5)[0][0]])],{color:i&1?'#7a5024':'#f1d6a4',w:2.2,a:.7});
  // dentin in three steps with its tubules
  const inn=k=>[rootF.map(([x,y])=>[6+(x-6)*k,8+(y-8)*k])];
  M.cut(c,seg(-24),{color:'#fff2d0',to:'#e2bb7c',lift:6,rough:.6});M.hole(c,inn(.70),{color:'#fbe2ae',to:'#dcb06a',depth:9,rough:1,lip:'rgba(255,252,236,.8)'});M.hole(c,inn(.50),{color:'#f0cb8a',to:'#c8954f',depth:9,rough:1,lip:'rgba(255,248,220,.75)'});
  {const A=[],Bq=[],N=760;for(let i=0;i<N;i++){const a=i/N*TAU,q=[];const e=rootF[Math.floor(a/TAU*rootF.length)%rootF.length],R1=Math.hypot(e[0]-6,e[1]-8)-26,a1=Math.atan2(e[1]-8,e[0]-6);const s0=.33+r()*.05,s1=.9+r()*.1;for(let j=0;j<=9;j++){const u=lerp(s0,s1,j/9),w=Math.sin(u*7.2)*.022;q.push([6+Math.cos(a1+w)*R1*u,8+Math.sin(a1+w)*R1*u])}(i&1?A:Bq).push(q)}M.lines(c,A,{color:'#7b4a1a',w:1.5,a:.55});M.lines(c,Bq,{color:'#fffaf0',w:1.5,a:.75})}
  for(let i=0;i<6;i++){const k=.44+i*.085;M.lines(c,[inn(k)[0].concat([inn(k)[0][0]])],{color:'#8a5a26',w:1.3,a:.24,emboss:.3})}
  // fine marks left by the cutting bur
  c.save();trace(c,seg(-24));c.clip();for(let i=0;i<26;i++){const y=-420+i*33+r()*14,p=[];for(let j=0;j<=14;j++)p.push([-360+j*52,y+Math.pow((j-7)/7,2)*46]);M.lines(c,[p],{color:i%3?'#ffffff':'#7a4a1c',w:1.6,a:i%3?.28:.13})}c.restore();
  // prepared canal: walls, then the orange filling far down
  M.hole(c,G.ellipse(6,8,112,142),{color:'#a9713a',to:'#6a3d1a',depth:22,rough:1,lip:'rgba(255,248,224,.9)',paint:q=>{const A=[];for(let i=0;i<60;i++){const a=i/60*TAU;A.push([[6+Math.cos(a)*112,8+Math.sin(a)*142],[14+Math.cos(a)*60,20+Math.sin(a)*82]])}M.lines(q,A,{color:'#4a260c',w:2,a:.35})}});
  M.hole(c,G.ellipse(12,16,82,106),{color:'#6d3c1a',to:'#3a1c0c',depth:16,rough:1});M.hole(c,G.ellipse(16,22,56,74),{color:'#e8823c',to:'#8d3d15',depth:18,rough:1,paint:q=>{for(let i=0;i<5;i++)M.lines(q,[G.ellipse(18+i*2,26,46-i*9,62-i*12)[0]],{color:'#ffc48c',w:2,a:.4})}});
  const v=c.createRadialGradient(-60,-60,300,0,0,FR+20);v.addColorStop(0,'rgba(20,6,10,0)');v.addColorStop(.72,'rgba(20,6,12,.12)');v.addColorStop(1,'rgba(10,4,14,.82)');c.fillStyle=v;c.fillRect(-700,-700,1400,1400)}});
 const amF=free([-150,-190,180,200],c=>{M.cut(c,G.blob(14,4,138,160,{seed:12,amp:.17,lobes:7}),{color:'#c6ced9',to:'#59637a',lift:12,rough:2.4,rim:1.8,paint:q=>{const r=rng(9);for(let i=0;i<190;i++){const x=-140+r()*310,y=-170+r()*350,w=10+r()*28;q.fillStyle=r()>.5?'rgba(255,255,255,.28)':'rgba(24,30,48,.26)';q.beginPath();q.moveTo(x,y);q.lineTo(x+w,y+r()*12-4);q.lineTo(x+w*.6,y+w*.7);q.lineTo(x-w*.1,y+w*.5);q.closePath();q.fill()}M.foil(q,-150,-180,320,370,{a:.72,angle:32});for(let i=0;i<34;i++){const x=-110+r()*250,y=-140+r()*290,w=2+r()*6;M.hole(q,G.blob(x,y,w*1.3,w,{seed:i+2,amp:.3}),{color:'#1c2438',depth:4,rough:0,tex:0})}M.lines(q,[[[-120,40],[-60,20],[10,52],[60,30],[150,70]],[[-40,-150],[-20,-90],[-50,-30]]],{color:'#1a2136',w:3,a:.6,emboss:.4})}})},{lift:10,tex:.2});
 const crF=free([-150,-180,160,190],c=>{M.cut(c,G.ellipse(6,8,115,145),{color:'#fffdf5',to:'#dccba4',lift:4,rough:.8,rim:2,paint:q=>{const r=rng(5);for(let i=0;i<620;i++){const x=-112+r()*236,y=-140+r()*296;q.fillStyle=i&1?'rgba(150,116,66,.3)':'rgba(255,255,255,.85)';q.beginPath();q.arc(x,y,.8+r()*2,0,7);q.fill()}for(let i=0;i<4;i++)M.lines(q,[G.ellipse(6,8,100-i*22,128-i*28)[0]],{color:'#b89a64',w:2,a:.28,emboss:.6});const g=q.createRadialGradient(-40,-60,10,0,0,170);g.addColorStop(0,'rgba(255,255,255,.65)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(-150,-180,310,370)}})},{lift:3,tex:.25});
 const glass=S.dyn(c=>{c.save();c.beginPath();c.arc(0,0,FR,0,7);c.clip();c.strokeStyle='rgba(255,226,150,.42)';c.lineWidth=2.4;for(const[a,b]of[[[-FR,0],[-190,0]],[[190,0],[FR,0]],[[0,-FR],[0,-210]],[[0,210],[0,FR]]]){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}c.beginPath();c.arc(0,0,505,0,7);c.stroke();for(let i=0;i<72;i++){const a=i*5*RAD,l=i%6?12:26;c.beginPath();c.moveTo(Math.cos(a)*505,Math.sin(a)*505);c.lineTo(Math.cos(a)*(505-l),Math.sin(a)*(505-l));c.stroke()}const g=c.createLinearGradient(-430,-430,-190,-190);g.addColorStop(0,'rgba(255,255,255,.30)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,FR-22,Math.PI*1.02,Math.PI*1.5);c.arc(-70,-70,FR-130,Math.PI*1.47,Math.PI*1.05,true);c.closePath();c.fill();c.restore()},{});
 const eyeOut=S.paper(G.add(G.ellipse(0,0,1180,1180,200),G.ellipse(0,0,FR+112,FR+112,200)),{px:0,py:0,color:'#141b33',to:'#070b18',lift:12,thick:0,rough:0,plies:0,res:.5,rim:0,sh:.6});
 const eye=S.paper(G.add(G.ellipse(0,0,FR+120,FR+120,200),G.ellipse(0,0,FR,FR,200)),{px:0,py:0,color:'#2b3550',to:'#0b1022',lift:30,thick:9,rough:.2,plies:0,sh:.9,res:.8,paint:c=>{for(const[a,b,k,z]of[[FR+4,FR+30,'#d9a63a','#7a4c10'],[FR+36,FR+96,'#3b4766','#161d36'],[FR+104,FR+118,'#c9922e','#6e430c']])M.cut(c,G.add(G.ellipse(0,0,b,b,200),G.ellipse(0,0,a,a,200)),{color:k,to:z,lift:6,rough:.1,paint:q=>M.foil(q,-b,-b,2*b,2*b,{a:.4})});const A=[];for(let i=0;i<220;i++){const a=i/220*TAU;A.push([[Math.cos(a)*(FR+40),Math.sin(a)*(FR+40)],[Math.cos(a)*(FR+92),Math.sin(a)*(FR+92)]])}M.lines(c,A,{color:'#0a1022',w:6,a:.8,emboss:.25})}});
 field.add(fieldS,amF,crF,glass,eyeOut,eye);eyeOut.to(b5-.12,{s:2.4},.34,'in').hide(b5+.24);field.show(tHi-.02).set(-1,{x:X4,y:Y4-40,s:.11}).to(tHi-.02,{x:540,y:985,s:.89},.62,'io');S.sfx(tHi-.02,'whoosh',.9);
 amF.set(-1,{rot:0}).to(tAm+.04,{s:1.14,rot:-14},.12,'out').to(tAm+.16,{x:-330,y:900,rot:-120},.42,'in').hide(tAm+.6);S.sfx(tAm+.08,'pop',.9);
 crF.set(-1,{s:1}).from(tAm+.36,{s:1.75,y:-120},.24,'in');S.sfx(tAm+.6,'thud',.9);

 // ================================================================== shot 5: a clockwork of equal gears. All turn together, so none can be called the driver
 const b6=B.b6.t0,tWh=S.at('b5','which'),tWk=S.at('b5','work'),RP=168,NT=28,PT=360/NT,GX=[116,328,540,752,964],GY=[842,1103,842,1103,842];
 const g5=S.group({order:24});g5.show(b5-.12);
 const gearS=(n,rp,ad,de,hole)=>{const p=[],q=360/n;for(let i=0;i<n;i++)for(const[a,r]of[[-.36,rp-de],[-.24,rp-de*.1],[-.13,rp+ad],[.13,rp+ad],[.24,rp-de*.1],[.36,rp-de]]){const t=(i+a)*q*RAD;p.push([Math.cos(t)*r,Math.sin(t)*r])}return hole?G.add([p],G.ellipse(0,0,hole,hole,72)):[p]};
 const plate5=S.paper(G.rect(-140,430,1360,1010),{color:'#17343a',to:'#07141c',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{for(let i=-2;i<24;i++){const x=-140+i*74,g=c.createLinearGradient(x,0,x+74,0);g.addColorStop(0,'rgba(160,214,214,.26)');g.addColorStop(.5,'rgba(120,190,196,.07)');g.addColorStop(1,'rgba(0,8,14,.5)');c.save();c.beginPath();c.moveTo(x+90,430);c.lineTo(x+164,430);c.lineTo(x-26,1440);c.lineTo(x-100,1440);c.closePath();c.clip();c.transform(1,0,-.188,1,170,0);c.fillStyle=g;c.fillRect(x-300,430,700,1010);c.restore()}
  const g=c.createRadialGradient(540,930,60,540,930,760);g.addColorStop(0,'rgba(255,214,140,.20)');g.addColorStop(1,'rgba(2,8,14,.72)');c.fillStyle=g;c.fillRect(-140,430,1360,1010);
  for(const[x,y]of[[328,790],[752,790],[540,1180],[116,1180],[964,1180]]){M.hole(c,G.ellipse(x,y,30),{color:'#0a1a20',depth:8,rough:0});M.cut(c,G.ellipse(x,y,23),{color:'#4b7fd0',to:'#17336f',lift:4,rough:0,paint:q=>M.foil(q,x-23,y-23,46,46,{a:.5})});M.lines(c,[[[x-15,y-9],[x+15,y+9]]],{color:'#0a1636',w:5})}}});g5.add(plate5);
 const darkGear=(x,y,rp,n,sp,o={})=>{const q=S.paper(gearS(n,rp,11,13,rp*.2),{px:0,py:0,color:'#3f4a4a',to:'#152226',lift:14,thick:6,rough:.4,plies:0,paint:c=>{M.cut(c,G.add(G.ellipse(0,0,rp-22),G.ellipse(0,0,rp-30)),{color:'#6d7468',to:'#2e3a3a',lift:3,rough:.1});for(let i=0;i<6;i++){const a=i*60;M.hole(c,G.arc(0,0,rp*.34,rp*.72,a+9,a+51),{color:'#0b1a20',depth:10,rough:.5,lip:'rgba(214,226,206,.3)'})}},...o});q.set(-1,{x,y}).to(b5-.2,{rot:sp},b6-b5+1,'lin');g5.add(q);return q};
 darkGear(330,690,190,32,40);darkGear(760,700,170,30,-46);darkGear(540,1330,176,30,44);darkGear(40,1300,150,26,-50);darkGear(1040,1290,150,26,-50);
 // meshing: teeth of one gear fall into the gaps of the next
 const spin=34;let prev=0;const gears=GX.map((x,i)=>{if(i){const th=Math.atan2(GY[i]-GY[i-1],GX[i]-GX[i-1])/RAD;prev=2*th+180-PT/2-prev}const base=prev,d=i%2?-1:1;
  const g=S.group({}),ring=S.paper(gearS(NT,RP,11,12,108),{px:0,py:0,color:'#e2ac3e',to:'#8c5714',lift:24,thick:8,rough:.25,plies:0,res:1.2,paint:c=>{M.foil(c,-185,-185,370,370,{a:.5,angle:-30});M.cut(c,G.add(G.ellipse(0,0,152,152,90),G.ellipse(0,0,108,108,72)),{color:'#f0c25a',to:'#a56a1a',lift:5,rough:.2,paint:q=>M.foil(q,-152,-152,304,304,{a:.42,angle:34})});for(let k=0;k<14;k++){const a=k*TAU/14;M.hole(c,G.ellipse(Math.cos(a)*134,Math.sin(a)*134,9.5),{color:'#3b2208',to:'#120a08',depth:6,rough:0,lip:'rgba(255,236,180,.7)'})}M.lines(c,[G.ellipse(0,0,117,117,80)[0].concat([[117,0]])],{color:'#5a3206',w:2,a:.7,emboss:.5})}});
  ring.set(-1,{rot:base-d*0}).to(b5-.2,{rot:base+d*spin},tWk-b5+.2,'lin').to(tWk,{rot:base+d*(spin+6)},.5,'out');g.add(ring);g.set(-1,{x,y:GY[i]});g5.add(g);g.ring=ring;return g});
 // still pictures in the hubs, one change each, all the same size
 const HR=106,hub=(paint,bg=['#1f4a52','#0c2028'])=>S.paper(G.ellipse(0,0,HR+4,HR+4,90),{px:0,py:0,color:bg[0],to:bg[1],lift:9,thick:5,rough:0,plies:0,res:1.5,paint:c=>{c.save();c.beginPath();c.arc(0,0,HR-3,0,7);c.clip();paint(c);const v=c.createRadialGradient(-22,-26,50,0,0,HR);v.addColorStop(0,'rgba(4,8,20,0)');v.addColorStop(1,'rgba(4,8,20,.5)');c.fillStyle=v;c.fillRect(-120,-120,240,240);c.restore();M.cut(c,G.add(G.ellipse(0,0,HR+4,HR+4,90),G.ellipse(0,0,HR-7,HR-7,90)),{color:'#3a4664',to:'#131a30',lift:7,rough:0,paint:q=>M.foil(q,-HR,-HR,2*HR,2*HR,{a:.55,angle:-40})})}});
 const Aq=anat(500),onRoot=(c,x,y,k,fn)=>{c.save();c.translate(x,y);c.scale(k,k);fn();c.restore()},rootMini=(c,x,y,k)=>onRoot(c,x,y,k,()=>{M.cut(c,Aq.rootS(1),{color:'dentin',lift:10,rough:.6,paint:q=>Aq.rootPaint(1,WARM)(q)})});
 const hubs=[hub(c=>{c.fillStyle='#f0d9a8';c.fillRect(-120,-120,240,240);M.trabecle(c,G.rect(-120,-120,240,240),{seed:14,pitch:34,open:.95,strut:.24,keep:([x,y])=>Math.hypot(x,y)>66});for(const[r,k,z]of[[60,'#fff0cd','#dcb878'],[52,'#f3dcae','#cfa462']])M.cut(c,G.blob(0,0,r,r,{seed:3,amp:.05}),{color:k,to:z,lift:4,rough:.6});['#b56f49','#8f4634','#5a2424','#2d131b'].forEach((q,i)=>M.hole(c,G.blob(0,0,46-i*4,46-i*4,{seed:3+i,amp:.05}),{color:q,to:mix(q,'ink',.3),depth:6,rough:.4}));M.cut(c,G.ellipse(0,3,24,28),{color:'#fff0cf',to:'#dcb878',lift:6,rough:.3});M.hole(c,G.ellipse(0,3,7,9),{color:'#d9722f',depth:3,rough:0})}),
  hub(c=>{rootMini(c,0,-18,.66);M.lines(c,[[[-98,-18],[-74,-18]],[[74,-18],[98,-18]]],{color:'#ffdf8f',w:5,a:.95})}),
  hub(c=>{c.save();c.translate(34,62);c.scale(.95,.95);const P0=[[0,0],[0,-30],[-1,-62],[-4,-84],[-22,-106],[-60,-118],[-150,-126]],W=t=>t<.3?13:t<.5?lerp(13,21,(t-.3)/.2):lerp(21,30,(t-.5)/.5);M.cut(c,G.strip(P0,W),{color:'#ffd873',to:'#a86a14',lift:9,rough:0,rim:1.4,paint:q=>{const P=sm(P0);stroke(q,P.map(([x,y])=>[x-3.4,y-4.4]),4.4,'rgba(255,250,224,.9)');stroke(q,P.map(([x,y])=>[x+4.4,y+6]),5,'rgba(110,58,4,.45)');const r=rng(5);for(let i=0;i<330;i++){q.fillStyle=r()>.5?'rgba(255,255,255,.9)':'rgba(90,60,20,.6)';q.beginPath();q.arc((r()-.5)*15,-r()*66,.6+r()*.9,0,7);q.fill()}}});c.restore();for(const d of[-1,1])for(let i=0;i<3;i++){c.strokeStyle=`rgba(190,236,240,${.75-i*.2})`;c.lineWidth=3.4;c.beginPath();c.arc(34,36,22+i*13,d>0?-.55:Math.PI-.55,d>0?.55:Math.PI+.55);c.stroke()}}),
  null,
  hub(c=>{rootMini(c,0,-58,1.02);onRoot(c,0,-58,1.02,()=>{M.cut(c,'M-17 -5 C-8 -8 8 -8 17 -5 L16.5 104 Q15 117 0 119 Q-15 117 -16.5 104Z',{color:'#fffdf4',to:'#e9dcbc',lift:5,rough:.4,rim:1.4,paint:q=>{const r=rng(8);for(let i=0;i<60;i++){q.fillStyle=r()>.5?'rgba(150,118,70,.35)':'rgba(255,255,255,.7)';q.beginPath();q.arc(-16+r()*32,-4+r()*120,.7+r()*1.3,0,7);q.fill()}}})})})];
 hubs.forEach((h,i)=>{if(h){gears[i].add(h);gears[i].hub=h}});
 // the eyepiece pulls back and turns out to be the hub of one more gear
 const kL=(HR+2)/(FR+118);field.to(b5-.1,{x:GX[3],y:GY[3],s:kL},.8,'io');S.sfx(b5-.1,'whoosh',.8);S.sfx(b5+.62,'tick',.8);
 field.to(b6-.2,{x:540,s:.0739},.66,'io').to(b6-.2,{y:790},.66,'back').to(b6+.5,{sx:0},.11,'in').hide(b6+.61);S.sfx(b6+.44,'tap',.7);S.sfx(b6+.52,'flip',.5);
 // the lamp tries every gear and settles on none
 const parts=gears.map((g,i)=>[g.ring,...(g.hub?[g.hub]:[fieldS,crF,eye])]),dt5=(tWk-tWh)/5.4;
 parts.forEach((p,i)=>p.forEach(n=>{n.to(tWh-.22,{shade:.58},.24,'out').to(tWh+i*dt5,{shade:0},.12,'out').to(tWh+i*dt5+dt5*.9,{shade:.58},.18,'out').to(tWk,{shade:0},.3,'out')}));
 GX.forEach((x,i)=>S.sfx(tWh+i*dt5,'tick',.7));S.sfx(tWk,'thud',.6);
 const lamp5=S.glow({x:GX[0],y:GY[0],r:290,color:'#ffd98a',a:0,order:45,z:60});GX.forEach((x,i)=>{if(i)lamp5.to(tWh+i*dt5-.1,{x,y:GY[i]},.2,'io')});lamp5.to(tWh-.1,{a:.32},.2).to(tWk-.05,{a:0},.2).show(tWh-.2).hide(b6);
 const all5=S.glow({x:540,y:960,r:640,color:'#ffcf7a',a:0,order:45});all5.to(tWk,{a:.34},.35,'soft').to(b6-.1,{a:0},.2).show(tWk-.1).hide(b6+.2);
 // bridge plates of the movement in front, out of focus dark
 const bridge=d=>{const X=x=>d<0?x:1080-x;return S.paper([[[X(-160),1236],...sm([[X(-60),1230],[X(40),1246],[X(96),1300],[X(170),1338],[X(280),1352],[X(420),1420]]),[X(420),1500],[X(-160),1500]]],{color:'#24434a',to:'#081419',lift:38,thick:10,rough:.2,z:56,order:43,plies:0,paint:c=>{band(c,sm([[X(-60),1230],[X(40),1246],[X(96),1300],[X(170),1338],[X(280),1352],[X(420),1420]]),9,['#8fb6b8','#3b6a70'],{lift:4});M.cut(c,G.ellipse(X(34),1318,26),{color:'#4b7fd0',to:'#17336f',lift:6,rough:0});M.lines(c,[[[X(34)-17,1308],[X(34)+17,1328]]],{color:'#0a1636',w:6})}})};
 const br=[bridge(-1),bridge(1)];br.forEach(n=>n.show(b5-.12));
 for(const n of[g4])n.hide(b5-.1);

 // ================================================================== shot 6: one clinic at night, two wings, a hundred teeth in each. Lit = healed
 const b7=B.b7.t0,tCl=S.at('b6','clinic'),tFi=S.at('b6','same'),tFar=S.at('b6','far'),tMs=S.at('b6','microsurgery');
 const g6=S.group({order:26});g6.show(b6-.2);
 const sky6=S.paper(G.rect(-140,430,1360,1010),{color:'#27306e',to:'#120f33',lift:26,thick:8,rough:.8,plies:0,paint:c=>{const g=c.createRadialGradient(540,700,40,540,700,760);g.addColorStop(0,'rgba(150,130,220,.55)');g.addColorStop(.5,'rgba(70,66,150,.25)');g.addColorStop(1,'rgba(8,8,34,.55)');c.fillStyle=g;c.fillRect(-140,430,1360,1010);const r=rng(4);for(let i=0;i<150;i++){const x=-100+r()*1300,y=440+r()*520,q=.8+r()*2.6;c.fillStyle=`rgba(255,${226+r()*28|0},${170+r()*70|0},${.4+r()*.6})`;c.beginPath();if(q>2.6){for(let k=0;k<8;k++){const a=k*Math.PI/4,R=k&1?q*.8:q*3;c.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}c.fill()}else{c.arc(x,y,q,0,7);c.fill()}}
  for(const[y,col,sd]of[[820,'#232a64',3],[900,'#1c2153',6]]){M.cut(c,G.hill(y,{amp:44,seed:sd,waves:2.6,x0:-160,x1:1240}),{color:col,to:'#0f0d2c',lift:9,rough:3})}}});g6.add(sky6);
 sky6.set(-1,{y:960}).to(b6-.18,{y:0},.46,'out');S.sfx(b6-.18,'slide',.7);
 const TW='M-12.5 -14.5 C-6 -19 6 -19 12.5 -14.5 C15.5 -8 13.5 0 11.5 4.5 C10.5 11 9.5 17 6.3 17 C3 17 3.2 6.5 0 6.5 C-3.2 6.5 -3 17 -6.3 17 C-9.5 17 -10.5 11 -11.5 4.5 C-13.5 0 -15.5 -8 -12.5 -14.5Z',PW=39,WY=786;
 const winXY=(cx,i)=>{const q=i%10,j=Math.floor(i/10);return[cx+(q-4.5)*PW+(q>4?7:-7),WY+j*37.6+(j>4?9:0)]};
 const TRIM=['#f0dcc0','#b2937f'],YB=1332,wing=(d)=>{const cx=d<0?238:842,g=S.group({px:540,py:YB}),x0=cx-228,x1=cx+228;
  // slate roof of fish scales with dormers
  const roof=S.paper([[[x0-8,738],[x0+30,632],[x1-30,632],[x1+8,738]]],{color:'#4d4a86',to:'#262257',lift:18,thick:7,rough:.6,plies:0,paint:c=>{for(let j=0;j<9;j++)for(let i=-1;i<24;i++){const x=x0-10+i*21+(j&1?10.5:0),y=632+j*13;M.cut(c,G.arc(x,y,0,12.5,0,180),{color:['#5d5a9c','#514d8d','#46427d'][(i*7+j*5)%3|0]||'#514d8d',to:'#2a2660',lift:2.4,rough:.2,rim:.7})}}});g.add(roof);
  for(const u of[-.62,0,.62]){const x=cx+u*165,q=S.paper([[[x-27,744],[x-27,690],[x,660],[x+27,690],[x+27,744]]],{color:'#f0dcc0',to:'#a98a78',lift:12,thick:5,rough:.4,plies:0,paint:c=>{M.hole(c,G.arc(x,712,0,15,180,360).concat([[[x-15,711],[x+15,711],[x+15,744],[x-15,744]]]),{color:'#ffd27a',to:'#b8601e',depth:5,rough:.1});M.lines(c,[[[x,697],[x,744]]],{color:'#6e4630',w:3})}});g.add(q)}
  const f=S.paper(G.rect(x0,732,456,YB-732),{color:'#40377a',to:'#1c1642',lift:22,thick:8,rough:.7,plies:0,paint:c=>{const r=rng(11);
   for(let j=0;j<44;j++)for(let i=0;i<12;i++){if(r()<.5)continue;const x=x0+i*42+(j&1?-20:0),y=738+j*14;c.fillStyle=r()>.5?'rgba(210,196,255,.07)':'rgba(6,2,30,.2)';c.fillRect(x,y,39,12)}
   M.cut(c,G.rect(x0-6,730,468,16),{color:TRIM[0],to:TRIM[1],lift:7,rough:.3});for(let i=0;i<27;i++)M.cut(c,G.rect(x0+4+i*17,747,10,9),{color:TRIM[0],to:TRIM[1],lift:3,rough:.2});
   for(let j=0;j<10;j++){const y=winXY(cx,j*10)[1]+20;M.lines(c,[[[cx-212,y],[cx-6,y]],[[cx+6,y],[cx+212,y]]],{color:'#8d7fc4',w:2.6,a:.55,emboss:.25})}
   for(let i=0;i<100;i++){const[x,y]=winXY(cx,i);M.hole(c,G.tf(G.svg(TW),{x,y,s:1.06}),{color:'#120d2c',to:'#070418',depth:6,rough:.2,lip:'rgba(214,200,255,.55)'})}
   for(const px of[x0+9,cx,x1-9])M.cut(c,G.rect(px-(px===cx?4:7),746,px===cx?8:14,416),{color:px===cx?'#6a5db0':TRIM[0],to:px===cx?'#3a3070':TRIM[1],lift:4,rough:.2});
   M.cut(c,G.rect(x0-6,1160,468,48),{color:'#fbecd2',to:'#d3b698',lift:7,rough:.4});M.lines(c,[[[x0+6,1165],[x1-6,1165]],[[x0+6,1203],[x1-6,1203]]],{color:'#7c5a4a',w:2,a:.6});c.textAlign='center';c.font=font(38,700);c.fillStyle='#241542';c.fillText(d<0?'old way':'microsurgery',cx,1197);
   for(let k=-1;k<=1;k++){const ax=cx+k*146,a=[[[ax-64,YB+20],[ax-64,1282],...[...Array(13)].map((_,i)=>[ax+64*Math.cos((180+i*15)*RAD),1282+64*Math.sin((180+i*15)*RAD)]),[ax+64,1282],[ax+64,YB+20]]];M.cut(c,G.tf(a,{x:ax*-.1,y:1282*-.1,s:1.1}),{color:TRIM[0],to:TRIM[1],lift:4,rough:.3});M.hole(c,a,{color:'#2a2058',to:'#0d0826',depth:12,rough:.3,paint:q=>{const g=q.createRadialGradient(ax,1340,8,ax,1340,130);g.addColorStop(0,d<0?'rgba(150,180,240,.6)':'rgba(255,190,90,.65)');g.addColorStop(1,'rgba(255,196,96,0)');q.fillStyle=g;q.fillRect(ax-70,1200,140,150)}})}}});
  g.add(f);return[g,cx]};
 const[wL6,cL]=wing(-1),[wR6,cR]=wing(1);
 // which windows light up: exactly 44 and exactly 91 of a hundred, from the ground up
 const paneC=(()=>{const n=96,cv=createCanvas(n,n),c=cv.getContext('2d');const g=c.createRadialGradient(48,48,4,48,48,46);g.addColorStop(0,'rgba(255,214,120,.75)');g.addColorStop(.5,'rgba(255,190,80,.28)');g.addColorStop(1,'rgba(255,170,60,0)');c.fillStyle=g;c.fillRect(0,0,n,n);c.translate(48,48);c.scale(2.05,2.05);trace(c,G.svg(TW));const l=c.createLinearGradient(-10,-18,8,18);l.addColorStop(0,'#fffbe2');l.addColorStop(.5,'#ffe08a');l.addColorStop(1,'#f5ab36');c.fillStyle=l;c.fill();c.lineWidth=1;c.strokeStyle='rgba(255,255,240,.9)';c.stroke();return cv})();
 const lights=(cx,N,sd,T0,rate)=>{const r=rng(sd),I=[...Array(100)].map((_,i)=>i);for(let i=99;i>0;i--){const j=Math.floor(r()*(i+1));[I[i],I[j]]=[I[j],I[i]]}const on=I.slice(0,N).map(i=>[i,(9-Math.floor(i/10))+r()*3.4]).sort((a,b)=>a[1]-b[1]).map((e,k)=>[winXY(cx,e[0]),T0+k*rate]);
  return S.dyn((c,t)=>{const a=c.globalAlpha;for(const[[x,y],ti]of on){const u=clamp((t-ti)/.2);if(u<=0)continue;const k=48*(1+.5*(1-u)),q=.93+.07*Math.sin(t*2.1+x*.7+y);c.globalAlpha=a*u*q;c.drawImage(paneC,x-k/2,y-k/2,k,k)}c.globalAlpha=a},{})};
 const RT=.0172;wL6.add(lights(cL,44,61,tFar,RT));wR6.add(lights(cR,91,62,tFar,RT));
 const cnt=(cx,N,cold)=>{const n=S.counter({suffix:'%',size:128,weight:800,color:cold?'#eef3fb':'#ffd566',to:cold?'#b6c4dd':'#eda52c',edge:cold?'#4c5f86':'#8a4f0c',thick:7,lift:13,tex:.3,x:cx,y:1272});n.from(tFar-.1,{s:.3},.3,'back').to(tFar,{v:N},N*RT+.12,'lin');return n};
 const c44=cnt(cL,44,true),c91=cnt(cR,91,false);wL6.add(c44);wR6.add(c91);S.sfx(tFar,'tick',.8);S.sfx(tFar+44*RT,'tap',.7);S.sfx(tFar+91*RT,'thud',.8);c91.to(tFar+91*RT+.12,{s:1.08},.1,'out').to(tFar+91*RT+.24,{s:1},.3,'spring');
 // the tower: what the two groups share
 const arcTop=(x,y,r,n=13)=>[...Array(n)].map((_,i)=>[x+r*Math.cos((180+i*180/(n-1))*RAD),y+r*Math.sin((180+i*180/(n-1))*RAD)]);
 const nic=(q=0)=>[[[482-q,1118+q],[482-q,914],...arcTop(540,914,58+q),[598+q,914],[598+q,1118+q]]],Ap=anat(500);
 const tower=S.group({px:540,py:YB}),tw=S.paper([[[456,600],[624,600],[624,YB],[456,YB]]],{color:'#5a4c9c',to:'#241c52',lift:30,thick:9,rough:.6,plies:0,paint:c=>{for(const y of[640,716])M.cut(c,G.rect(446,y,188,15),{color:TRIM[0],to:TRIM[1],lift:6,rough:.3});for(const x of[463,617])M.cut(c,G.rect(x-6,731,12,430),{color:TRIM[0],to:TRIM[1],lift:4,rough:.2});
   M.cut(c,G.ellipse(540,790,62,62),{color:TRIM[0],to:TRIM[1],lift:6,rough:.2});M.hole(c,G.ellipse(540,790,52,52),{color:'#1a1238',to:'#0b0720',depth:9,rough:.2});
   M.cut(c,nic(11),{color:TRIM[0],to:TRIM[1],lift:6,rough:.3});M.hole(c,nic(),{color:'#231a52',to:'#0c0726',depth:14,rough:.3,paint:q=>{q.save();q.translate(540,934);q.scale(.98,.98);M.cut(q,Ap.rootS(1),{color:'dentin',lift:10,rough:.5,paint:k=>Ap.rootPaint(1,WARM)(k)});M.hole(q,'M-17.5 -8 L17.5 -8 L17 104 Q15 118 0 120 Q-15 118 -17 104Z',{color:'#6d3c1a',to:'#2c140a',depth:8,rough:.3});q.restore()}});
   M.cut(c,G.rect(446,1160,188,16),{color:TRIM[0],to:TRIM[1],lift:6,rough:.3});M.cut(c,[[[492,YB+4],[492,1238],...arcTop(540,1238,48),[588,1238],[588,YB+4]]],{color:TRIM[0],to:TRIM[1],lift:5,rough:.3});M.hole(c,[[[500,YB+4],[500,1238],...arcTop(540,1238,40),[580,1238],[580,YB+4]]],{color:'#ffdc90',to:'#b8601e',depth:10,rough:.2,paint:q=>{q.fillStyle='rgba(60,24,10,.6)';q.fillRect(538,1194,4,150);for(const x of[506,546])q.fillRect(x,1268,28,60)}});M.cut(c,G.rect(484,YB-9,112,12),{color:TRIM[0],to:TRIM[1],lift:5,rough:.3})}});
 tower.add(tw);const sign=free([470,720,610,860],c=>{M.cut(c,G.tf(G.svg(TW),{x:540,y:791,s:2.1}),{color:'#fffbe8',to:'#ffd87a',lift:6,rough:.1})},{lift:5});sign.set(-1,{a:.16}).to(tCl,{a:1},.12,'out');const sGl=S.glow({x:540,y:790,r:190,color:'#ffd98a',a:0});sGl.to(tCl,{a:.8},.18,'out').to(tCl+.4,{a:.5},.6);tower.add(sGl,sign);S.sfx(tCl,'tick',.9);
 const plug6=creamPlug({res:2});plug6.set(-1,{x:540,y:934,s:.98});plug6.from(tFi,{y:'-=120',a:0},.34,'in');const pGl=S.glow({x:540,y:985,r:150,color:'#ffe7b0',a:0});pGl.to(tFi+.34,{a:.6},.12,'out').to(tFi+.7,{a:.25},.6);tower.add(plug6,pGl);S.sfx(tFi+.34,'tap',.8);
 g6.add(wL6,wR6,tower);
 [[tower,.02],[wL6,.16],[wR6,.24]].forEach(([g,d])=>g.set(-1,{fold:88}).show(b6+d).to(b6+d,{fold:0},.6,'back'));S.sfx(b6+.1,'flip',.7);
 const tCo=S.at('b6','closer');[[wL6,-1],[wR6,1]].forEach(([w,d])=>w.set(-1,{x:d*74}).to(tCo-.1,{x:d*-4},.42,'in').to(tCo+.32,{x:0},.35,'spring'));tower.to(tCo+.3,{s:1.025},.06,'out').to(tCo+.36,{s:1},.4,'spring');S.sfx(tCo-.1,'slide',.8);S.sfx(tCo+.3,'thud',.9);
 const gR6=S.glow({x:cR,y:950,r:430,color:'#ffc766',a:0});gR6.to(tMs-.1,{a:.2},.4,'soft');wR6.add(gR6);
 // garden in front
 const lampPost=d=>{const x=d<0?-3:1083;return free([x-70,640,x+70,1440],c=>{const cut=(q,o)=>M.cut(c,G.tf(typeof q==='string'?G.svg(q):q,{x}),{color:'#39406e',to:'#0e1030',lift:6,rough:.2,...o});cut(G.rect(-6,800,12,640));for(const y of[900,1180])cut(G.rrect(-11,y,22,16,5));cut('M-13 806 C-26 812 -30 800 -22 794 L22 794 C30 800 26 812 13 806Z');cut('M-30 712 L30 712 L18 796 L-18 796Z',{color:'#fff3c4',to:'#ffbe58',lift:3});M.lines(c,[[[x,712],[x,796]],[[x-29,712],[x-18,796]],[[x+29,712],[x+18,796]]],{color:'#20264e',w:4});cut('M-38 714 L38 714 L24 690 C14 682 10 676 0 662 C-10 676 -14 682 -24 690Z')},{lift:32,z:50})};
 const lg6=[-1,1].map(d=>S.glow({x:d<0?-3:1083,y:752,r:150,color:'#ffcf7a',a:.42,z:50,order:42}));
 const hedge=S.paper(G.hill(1366,{amp:12,seed:8,waves:5}),{color:'#1b2748',to:'#0b0e28',lift:26,thick:6,rough:4,plies:0,z:40,paint:c=>{const r=rng(2),A=[];for(let i=0;i<220;i++){const x=-100+r()*1300,y=1366+r()*70;A.push(sm([[x,y],[x+6,y-8],[x+15,y-11]]))}M.lines(c,A,{color:'#7e95ca',w:2.2,a:.3})}});
 const ga=[lampPost(-1),lampPost(1),hedge];ga.forEach((n,i)=>{n.o.order=42;n.show(b6-.18);n.set(-1,{y:900}).to(b6-.14,{y:0},.6,'soft')});lg6.forEach(n=>n.show(b6+.4));
 g5.hide(b6+.35);br.forEach(n=>n.to(b6-.18,{y:300},.35,'in').hide(b6+.3));

 // ================================================================== shot 7: extreme close-up. Two identical roots, two different tips
 const b8=B.b8.t0,tBu=S.at('b7','bur'),tUs=S.at('b7','ultrasonic'),tGp=S.at('b7','gap'),tJm=S.at('b7','just'),tOn=S.at('b7','only'),K7=2.02,XA=262,XB=818,YC=1108;
 const g7=S.group({order:25});g7.show(b7-.3);
 const wall7=S.paper(G.rect(-140,430,1360,1010),{color:'#1f6f78',to:'#072832',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{
  // the two motions cut into the wall: turning on the left, shaking on the right
  for(let i=0;i<9;i++){const q=1-i/9;M.cut(c,(()=>{const p=[];for(let a=0;a<360;a+=4){const R=70+(8-i)*58+Math.sin(a*RAD*9+i*.9)*6*(1+(8-i)*.35);p.push([XA+Math.cos(a*RAD)*R,960+Math.sin(a*RAD)*R])}return[p]})(),{color:mix('#0f4650','#3c9a9c',i/9),to:mix('#07262f','#1c636c',i/9),lift:8,rough:.6})}
  c.save();c.beginPath();c.rect(540,430,700,1010);c.clip();c.fillStyle='#1b6972';c.fillRect(540,430,700,1010);for(let i=0;i<9;i++)for(const d of[-1,1]){if(!i&&d<0)continue;const w=i?0:0,x0=XB+d*(i*44),amp=15*(1-i*.07),p=[];for(let y=420;y<=1450;y+=6)p.push([x0+Math.sin(y/27)*amp,y]);const e=d>0?1400:300;M.cut(c,[[...p,[e,1450],[e,420]]],{color:mix('#3c9a9c','#0f4650',i/9),to:mix('#1c636c','#07262f',i/9),lift:8,rough:.3})}c.restore();
  const g=c.createRadialGradient(540,900,120,540,900,820);g.addColorStop(0,'rgba(255,240,200,.13)');g.addColorStop(1,'rgba(2,14,24,.72)');c.fillStyle=g;c.fillRect(-140,430,1360,1010);
  M.cut(c,G.rect(533,430,14,1010),{color:'#f3cf74',to:'#a8701c',lift:8,rough:.2,paint:q=>M.foil(q,533,430,14,1010,{a:.4,angle:80})})}});g7.add(wall7);
 const BL=1.05747,A7=anat(640),root7=x=>{const n=S.paper(G.tf(A7.rootS(BL),{x,y:0,s:K7}),{px:x,py:0,color:'dentin',lift:30,thick:10,rough:.7,plies:0,seed:71,res:1,paint:c=>{c.save();c.translate(x,0);c.scale(K7,K7);A7.rootPaint(BL,WARM)(c);c.restore()}});n.set(-1,{y:YC});return n};
 const rA=root7(XA),rB=root7(XB);g7.add(rB,rA);
 const tRa=S.at('b7','randomized'),tCh=S.at('b7','changed'),dX=XB-XA;
 // identical twins, dealt like cards: they swap sides twice before anything is done to them
 rA.set(-1,{y:YC+520}).to(b7+.02,{y:YC},.42,'back');rB.set(-1,{y:YC+520}).to(b7+.1,{y:YC},.42,'back');
 [[tRa-.02,.4,1],[tRa+.42,.4,0]].forEach(([t,d,k])=>{rA.to(t,{x:k?dX:0},d,'io');rB.to(t,{x:k?-dX:0},d,'io');rA.to(t,{y:YC-74,s:1.05,z:k?26:-10},d/2,'out').to(t+d/2,{y:YC,s:1,z:0},d/2,'in');rB.to(t,{y:YC+46,s:.95,z:k?-10:26},d/2,'out').to(t+d/2,{y:YC,s:1,z:0},d/2,'in');S.sfx(t,'slide',.55);S.sfx(t+d-.04,'tap',.6)});
 // what each tip leaves behind: a wide round pit, a slim straight one
 const pitA=free([-100,-14,100,140],c=>{M.hole(c,'M-74 -10 L74 -10 C82 40 66 96 0 100 C-66 96 -82 40 -74 -10Z',{color:'#9c6430',to:'#3c1c0c',depth:20,rough:1.2,lip:'rgba(255,248,224,.9)',paint:q=>{for(let i=0;i<5;i++)M.lines(q,[sm([[-70+i*7,14+i*17],[0,40+i*17],[70-i*7,14+i*17]])],{color:'#ffd9a0',w:2,a:.3})}})},{shadow:0,lift:0}),pitB=free([-50,-14,50,190],c=>{M.hole(c,'M-26 -8 L26 -8 L24 156 Q20 172 0 174 Q-20 172 -24 156Z',{color:'#8a5528',to:'#2e150a',depth:14,rough:.4,lip:'rgba(255,248,224,.9)'})},{shadow:0,lift:0});
 pitA.set(-1,{x:XA,y:YC+2,a:0}).to(tBu+.45,{a:1},.2);pitB.set(-1,{x:XB,y:YC+2,a:0}).to(tUs+.45,{a:1},.2);g7.add(pitA,pitB);
 // the bur turns: its flutes are drawn live
 const BR=76,burS=free([-90,-760,90,10],c=>{steelTube(c,[[0,-760],[0,-BR*3.3]],BR*.98);M.cut(c,G.rrect(-BR*.66,-BR*4.1,BR*1.32,BR*.5,8),{color:'#d8b25a',to:'#8a5f1c',lift:6,rough:.1,paint:q=>M.foil(q,-BR,-BR*4.2,BR*2,BR,{a:.6,angle:6})});M.cut(c,[[[-BR*.49,-BR*3.4],[BR*.49,-BR*3.4],[BR*.27,-BR*.7],[-BR*.27,-BR*.7]]],{color:'#eef3f9',to:'#5d6c88',lift:6,rough:.1,paint:q=>{const g=q.createLinearGradient(-BR*.5,0,BR*.5,0);g.addColorStop(0,'rgba(20,30,56,.45)');g.addColorStop(.3,'rgba(255,255,255,.75)');g.addColorStop(.6,'rgba(60,76,108,.15)');g.addColorStop(1,'rgba(14,20,44,.6)');q.fillStyle=g;q.fillRect(-BR,-BR*3.4,2*BR,BR*3)}})},{tex:.12,lift:30});
 const burH=S.dyn((c,t)=>{const R=BR,sp=(clamp(t-tBu,0,9))*1.9,g=c.createRadialGradient(-R*.35,-R*.4,R*.06,0,0,R*1.04);g.addColorStop(0,'#ffffff');g.addColorStop(.28,'#d3dde9');g.addColorStop(.68,'#7787a2');g.addColorStop(1,'#222c46');c.save();c.shadowColor='rgba(3,8,28,.6)';c.shadowBlur=22;c.shadowOffsetX=8;c.shadowOffsetY=14;c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.restore();c.save();c.beginPath();c.arc(0,0,R-1,0,7);c.clip();c.lineCap='round';for(let i=0;i<8;i++){const l0=(i/8+sp*.5)*TAU,run=[];for(let j=0;j<=26;j++){const f=(j/26-.5)*Math.PI*.98,l=l0+f*.62,vis=Math.cos(l);run.push([R*Math.cos(f)*Math.sin(l),R*Math.sin(f),vis])}const seg=(dx,wd,cl)=>{c.strokeStyle=cl;for(let j=1;j<run.length;j++){const a=run[j-1],b=run[j];if(a[2]<.02||b[2]<.02)continue;const f=(j/26-.5)*Math.PI*.98;c.lineWidth=wd*Math.max(.18,b[2]*Math.cos(f))+1;c.beginPath();c.moveTo(a[0]+dx*b[2],a[1]);c.lineTo(b[0]+dx*b[2],b[1]);c.stroke()}};seg(0,R*.26,'#1d2946');seg(-R*.045,R*.12,'#56678a');seg(R*.13,R*.055,'rgba(255,255,255,.95)')}const v=c.createRadialGradient(-R*.3,-R*.35,R*.3,0,0,R);v.addColorStop(0,'rgba(10,16,34,0)');v.addColorStop(1,'rgba(10,16,34,.6)');c.fillStyle=v;c.fillRect(-R,-R,2*R,2*R);c.restore()},{});
 const bur7=S.group({});bur7.add(burS,burH);bur7.set(-1,{x:XA,z:30,rot:-15});g7.add(bur7);
 const us7=usTip(2.62,{});const us7g=S.group({});us7g.add(us7);us7.set(-1,{sx:-1});us7g.set(-1,{x:XB,y:YC+158,z:30});g7.add(us7g);
 // both hover first, then each one goes to work on its own word
 bur7.k.y=[{t:-1e9,d:0,a:-40,b:-40,e:E.lin}];bur7.to(tCh-.16,{y:YC-250},.5,'soft').to(tBu,{y:YC+22},.42,'io');us7g.k.y=[{t:-1e9,d:0,a:300,b:300,e:E.lin}];us7g.to(tCh+.02,{y:YC-130},.5,'soft').to(tOn,{y:YC-146},.12,'out').to(tOn+.12,{y:YC-130},.3,'spring').to(tUs,{y:YC+158},.45,'io');
 for(let i=0;i<34;i++){const t=tUs+.42+i*.05;if(t<tGp-.2)us7g.to(t,{x:XB+(i&1?-4:4)},.045,'sine')}S.sfx(tBu+.36,'tap',.7);S.sfx(tUs+.4,'tick',.9);S.sfx(tCh-.16,'slide',.6);S.sfx(tOn,'tick',.7);bur7.to(tOn,{y:'-=16'},.12,'out').to(tOn+.12,{y:'+=16'},.3,'spring');
 // chips from the bur, ripples from the ultrasonic tip
 const chips=S.dyn((c,t)=>{const u=t-(tBu+.4);if(u<0)return;const r=rng(9);for(let i=0;i<34;i++){const t0=r()*1.1,a=-Math.PI*(.12+.76*r()),v=190+r()*260,q=3+r()*7,ph=(u-t0)%1.1;if(u<t0||t>tGp-.1+ph*.2)continue;const sd=i&1?1:-1,x=sd*(66+Math.abs(Math.cos(a))*v*ph),y=-6+Math.sin(a)*v*.8*ph+620*ph*ph;c.save();c.translate(x,y);c.rotate(ph*9+i);c.fillStyle=i%3?'#fbe7bb':'#e2b877';c.globalAlpha=clamp((1.1-ph)*3);c.beginPath();c.moveTo(-q,-q*.6);c.lineTo(q,-q*.4);c.lineTo(q*.5,q*.7);c.closePath();c.fill();c.restore()}},{z:34}).set(-1,{x:XA,y:YC});
 const rip=S.dyn((c,t)=>{const u=t-(tUs+.45);if(u<0||t>tGp)return;c.lineCap='round';for(let i=0;i<4;i++){const q=(u*1.9+i/4)%1;c.strokeStyle=`rgba(255,240,180,${(1-q)*.95})`;c.lineWidth=7*(1-q)+2;for(const d of[-1,1]){c.beginPath();c.arc(0,-60,54+q*120,d>0?-.5:Math.PI-.5,d>0?.5:Math.PI+.5);c.stroke()}}},{z:34}).set(-1,{x:XB,y:YC});g7.add(chips,rip);
 const tag7=[S.tag('bur',{size:46,color:'#dfe7f2',ink:'#1b2745',x:424,y:800,lift:16}),S.tag('ultrasonic',{size:46,color:'gold',x:722,y:760,lift:16})];tag7[0].from(tBu,{s:0},.35,'back');tag7[1].from(tUs,{s:0},.35,'back');g7.add(...tag7);
 // randomized: the clinic opens down the middle
 wL6.to(b7-.2,{x:-620},.5,'in').hide(b7+.32);wR6.to(b7-.2,{x:620},.5,'in').hide(b7+.32);tower.to(b7-.2,{y:900},.42,'in').hide(b7+.3);ga.forEach((n,i)=>n.to(b7-.2,{x:i<2?(i?300:-300):0,y:i<2?0:300},.35,'in').hide(b7+.2));lg6.forEach(n=>n.hide(b7-.2));sky6.to(b7-.2,{y:1000},.5,'in');g6.hide(b7+.34);S.sfx(b7-.2,'whoosh',.7);

 // the same two roots rise to their results against the same rule as before
 const XL=240,XR=838,yA=Y0-70.9*P1,yB=Y0-80.5*P1,tSm=S.at('b7','smaller'),tR7=tGp-.12;
 rA.to(tR7,{y:yA,x:XL-XA},.75,'io');rB.to(tR7,{y:yB,x:XR-XB},.75,'io');pitA.to(tR7,{y:yA+2,x:XL},.75,'io');pitB.to(tR7,{y:yB+2,x:XR},.75,'io');
 bur7.to(tR7-.1,{y:-60},.45,'in').hide(tR7+.4);us7g.to(tR7-.1,{y:-260},.45,'in').hide(tR7+.4);S.sfx(tR7,'slide',.8);
 const rule7=ruler(70.9,80.5);rule7.set(-1,{y:800}).show(tR7-.05).to(tR7,{y:0},.7,'soft');rule7.lit.to(tSm,{wipe:1},.3,'out');g7.add(rule7);const gl7=S.glow({x:540,y:Y0-75.7*P1,r:190,color:'#ffd071',a:0});gl7.to(tSm,{a:.7},.3,'soft');g7.add(gl7);S.sfx(tSm+.1,'tick',.7);
 const ptr=(x0,x1,y,col)=>S.paper([[[x0,y-3.5],[x1,y-3.5],[x1,y+3.5],[x0,y+3.5]]],{color:col,lift:6,thick:1.5,rough:0,z:6});
 const pt7=[ptr(XL+214,497,yA,'#e9f0fb'),ptr(583,XR-214,yB,'#ffd566')];pt7.forEach((n,i)=>{n.o.dir=i?'left':'right';n.set(-1,{wipe:0}).to(tR7+.72,{wipe:1},.25,'out')});g7.add(...pt7);
 const led7=S.paper(G.rect(-140,Y0,1360,190),{color:'#12444f',to:'#061c26',lift:22,thick:0,rough:.5,plies:0,sh:.8,paint:c=>{M.cut(c,G.rect(-140,Y0,1360,14),{color:'#3c9a9c',to:'#1c636c',lift:5,rough:.5});M.cut(c,G.rect(-140,Y0+14,1360,7),{color:'#e9bc55',to:'#a87420',lift:2,rough:.3})}});led7.set(-1,{y:260}).to(tR7+.1,{y:0},.6,'soft');g7.add(led7);
 const n70=num('70.9%',XL,1178,134,'#eef3fb',{edge:'#33446b',to:'#b6c4dd'}),n80=num('80.5%',XR,1178,134,'#ffd566',{edge:'#7a430a',to:'#eda52c'});[n70,n80].forEach((n,i)=>{n.from(tR7+.62+i*.12,{s:1.6,y:'-=70',a:0},.24,'in');S.sfx(tR7+.84+i*.12,'thud',.7)});g7.add(n70,n80);
 tag7[0].to(tR7,{x:XL,y:1280},.6,'io');tag7[1].to(tR7,{x:XR,y:1280},.6,'io');
 // P on a dial from .10 to 0: the needle stops just short of the .05 line
 const DY=753,DR=115,dial=S.group({px:540,py:DY}),half=(r,q=0)=>[...Array(41)].map((_,i)=>[540+r*Math.cos((180+i*4.5)*RAD),DY+q+r*Math.sin((180+i*4.5)*RAD)]),face=S.paper([[...half(DR),[540+DR,DY+15],[540-DR,DY+15]]],{color:'#e2ac3e',to:'#8c5714',lift:26,thick:6,rough:.2,plies:0,res:1.6,paint:c=>{M.foil(c,400,DY-140,280,170,{a:.55,angle:-20});M.hole(c,[half(DR-12)],{color:'#fdf5df',to:'#e6d3aa',depth:7,rough:0});
  M.cut(c,[[[540,DY],...[...Array(21)].map((_,i)=>[540+(DR-15)*Math.cos((270+i*4.5)*RAD),DY+(DR-15)*Math.sin((270+i*4.5)*RAD)])]],{color:'#bfe3c4',to:'#7fbf93',lift:2,rough:0,rim:.5});
  const A=[];for(let i=0;i<=20;i++){const a=(180+i*9)*RAD,l=i%5?9:17,R=DR-15;A.push([[540+R*Math.cos(a),DY+R*Math.sin(a)],[540+(R-l)*Math.cos(a),DY+(R-l)*Math.sin(a)]])}M.lines(c,A,{color:'#3a2a18',w:2.4,a:.85});M.lines(c,[[[540,DY],[540,DY-DR+14]]],{color:'#b3242c',w:5});
  c.fillStyle='#b3242c';c.textAlign='left';c.font=font(36,800);c.fillText('.05',547,DY-54)}});
 const needle=S.paper([[[-5,0],[-1.6,-93],[1.6,-93],[5,0]]],{px:0,py:0,color:'#22304f',lift:7,thick:2,rough:0});needle.set(-1,{x:540,y:DY,rot:-84}).to(tJm-.12,{rot:-10.8},.62,'back');
 const hubP=S.paper(G.ellipse(0,0,25),{px:0,py:0,color:'#22304f',to:'#0e1730',lift:9,thick:3,rough:0,res:2,paint:c=>{c.fillStyle='#ffe9b8';c.font=font(34,800);c.textAlign='center';c.fillText('P',0,12.5)}});hubP.set(-1,{x:540,y:DY-4});
 dial.add(face,needle,hubP);dial.from(tSm+.12,{y:'-=300'},.5,'soft');g7.add(dial);S.sfx(tSm+.5,'tap',.6);S.sfx(tJm+.32,'tick',1);

 // ================================================================== shot 8: a slice through time. The operated root end is the core, every ring a year of follow-up.
 // Two different woods are inlaid on either side of the gold year-5 ring: these are different studies
 const b9=B.b9.t0,tMe=S.at('b8','meta-analysis'),tLo=S.at('b8','lower'),t80=S.at('b8','80%'),t5=S.at('b8','five'),tLg=S.at('b8','longer'),tYr=S.at('b8','may')+.12,CX8=246,CY8=1010,PAN=1420;
 const rr=(a,r,k=0)=>r*(1+.015*Math.sin(2*a+.6+k)+.010*Math.sin(3*a+2.1+r*.002+k*2)+.006*Math.sin(5*a+1+r*.004+k)+.003*Math.sin(11*a+r*.01)),yr=k=>122+64*k;
 const ringS=(r,k=0,n=200)=>[[...Array(n)].map((_,i)=>{const a=i/n*TAU,q=rr(a,r,k);return[Math.cos(a)*q,Math.sin(a)*q]})];
 const g8=S.group({order:27});g8.show(b8-.3).hide(b9+.75);
 const leafP=(L,W)=>{const p=[];for(let i=0;i<=16;i++){const u=i/16;p.push([Math.sin(u*Math.PI)*W*(1-.35*u)*(1+.10*Math.sin(u*38)),-u*L])}for(let i=16;i>=0;i--){const u=i/16;p.push([-Math.sin(u*Math.PI)*W*(1-.35*u)*(1+.10*Math.sin(u*38+1.5)),-u*L])}return[p]};
 const leafD=(c,x,y,L,W,rot,col,o={})=>{M.cut(c,G.tf(leafP(L,W),{x,y,rot}),{color:col,to:mix(col,'#050b18',.5),lift:9,rough:.8,...o,paint:q=>{q.save();q.translate(x,y);q.rotate(rot*RAD);const A=[[[0,0],[0,-L]]];for(let i=1;i<9;i++){const u=i/9.5;for(const d of[-1,1])A.push(sm([[0,-u*L],[d*W*.42,-u*L-W*.24],[d*W*.92*Math.sin(u*Math.PI),-u*L-W*.42]]))}M.lines(q,A,{color:o.vein||'#bfe0c0',w:2.2,a:.34});q.restore()}})};
 const s8a=S.group({}),wheel=S.group({}),s8b=S.group({});g8.add(s8a,wheel,s8b);
 s8a.add(S.paper(G.rect(-140,430,1360,1010),{color:'#12403f',to:'#060f1d',lift:20,thick:5,rim:0,rough:0,plies:0,paint:c=>{const r=rng(14);for(let i=0;i<120;i++){const u=i/120;leafD(c,-120+r()*1320,440+r()*1010,110+r()*130,34+r()*30,r()*360,mix(['#0d2f36','#133f3e','#1a4a3a','#2a3f52'][i%4],'#071321',.55-.5*u),{vein:'#8fc7b4'})}
  const g=c.createRadialGradient(420,980,300,420,980,980);g.addColorStop(0,'rgba(255,200,110,.14)');g.addColorStop(1,'rgba(3,8,20,.72)');c.fillStyle=g;c.fillRect(-140,430,1360,1010)}}));
 const IN=['#dd9c5c','#d28e4f','#c67f43','#b97139','#ab6431'],OUTW=['#6c4a45','#5e4042','#51383f','#45313c','#3a2a38'];
 const disc=S.paper(ringS(812,1,260),{px:0,py:0,color:'#4a3734',to:'#1c1522',lift:46,thick:12,rough:6,plies:0,rim:.8,paint:c=>{const r=rng(5);
  {const pt=(a,q)=>{const e=rr(a*RAD,1,1);return[Math.cos(a*RAD)*q*e,Math.sin(a*RAD)*q*e]};
   for(let lay=0;lay<3;lay++){let a=lay*2.7;while(a<360+lay*2.7){const w=(lay===2?4.6:6.4)+r()*5.5,top=(lay===2?781:lay?796:806)+r()*9,P=[],n=9;
     for(let k=0;k<=n;k++){const u=k/n,h=Math.pow(Math.sin(Math.PI*clamp(u*.92+.04)),.42);P.push(pt(a+w*(u-.5)*1.12,lerp(752,top,h)+(r()-.5)*7))}for(let k=n;k>=0;k--)P.push(pt(a+w*(k/n-.5)*1.02,744));
     const col=[['#57413f','#241a24'],['#7d6052','#352731'],['#a4846c','#4a3639']][lay];M.cut(c,[P],{color:mix(col[0],['#8d7a78','#6d4a3c','#7c6a5a'][Math.floor(r()*3)],r()*.45),to:col[1],lift:lay?7:5,rough:2.2,rim:1.3,paint:q=>{const A=[];for(let m=0;m<4;m++){const L=[],q0=758+m*11+r()*4;for(let k=0;k<=8;k++)L.push(pt(a+w*(k/8-.5)*.9,q0+Math.sin(k*1.9+m*2+a)*3.2+(k===0||k===8?-5:0)));A.push(sm(L))}M.lines(q,A,{color:'#150c14',w:2,a:.5,emboss:.55})}});a+=w*(.86+r()*.12)}}
   // the pale living layer just under the bark
   M.cut(c,ringS(764,1,240),{color:'#c79a6a',to:'#7c5136',lift:5,rough:1.6,rim:1.4})}
  const wood=(cols,from,k0,sd,dark)=>{for(let j=cols.length-1;j>=0;j--){const k=k0+j+1,R=yr(k);M.cut(c,ringS(R,from),{color:cols[j],to:mix(cols[j],dark,.42),lift:10,rough:1.1,rim:1.2,paint:q=>{const A=[],Bq=[],C=[];
     for(let i=1;i<9;i++){const u=i/9,rad=R-62*(1-u)*1-2;(i%3?A:Bq).push(ringS(rad+(r()-.5)*3,from,160)[0].concat([ringS(rad,from,160)[0][0]]))}M.lines(q,A,{color:dark,w:1.3,a:.34,emboss:.5});M.lines(q,Bq,{color:dark,w:2.4,a:.42,emboss:.6});
     for(let i=0;i<150;i++){const a=r()*TAU,r0=R-64+r()*30,l=14+r()*30;C.push([[Math.cos(a)*r0,Math.sin(a)*r0],[Math.cos(a+.004)*(r0+l),Math.sin(a+.004)*(r0+l)]])}M.lines(q,C,{color:dark,w:1.3,a:.3,emboss:.6})}})}};
  wood(OUTW,1,5,3,'#140d1c');
  // drying cracks run in from the bark
  for(const[a,r0,w]of[[23,560,15],[-19,600,10],[47,470,12],[-41,600,9],[108,520,12],[168,480,13],[236,540,12],[300,500,11]]){const L=[],Q=[];for(let i=0;i<=14;i++){const u=i/14,R=lerp(r0,790,u),aa=(a+Math.sin(i*1.7+a)*.45)*RAD,h=w*Math.pow(u,.8)+.6;L.push([Math.cos(aa)*R-Math.sin(aa)*h,Math.sin(aa)*R+Math.cos(aa)*h]);Q.unshift([Math.cos(aa)*R+Math.sin(aa)*h,Math.sin(aa)*R-Math.cos(aa)*h])}M.hole(c,[[...L,...Q]],{color:'#150d18',to:'#07050c',depth:9,rough:1.4,lip:'rgba(255,220,190,.3)'})}
  // moss and lichen on the old side
  {const A=[],Bq=[];for(let i=0;i<760;i++){const a=(-60+r()*46)*RAD,R=742+Math.pow(r(),.5)*70,x=Math.cos(a)*R,y=Math.sin(a)*R;(i&1?A:Bq).push(sm([[x,y],[x-2+r()*4,y-7],[x+(r()-.3)*9,y-12-r()*5]]))}M.lines(c,A,{color:'#4f8a4c',w:3,a:.95});M.lines(c,Bq,{color:'#9cc862',w:2.4,a:.95})}
  for(let i=0;i<9;i++){const a=(26+r()*34)*RAD,R=640+r()*100;for(let k=0;k<26;k++){const b=r()*TAU,d=Math.sqrt(r())*(12+i%3*7);c.fillStyle=['#a7c0a0','#86a58f','#c6d3a8'][k%3];c.globalAlpha=.55;c.beginPath();c.arc(Math.cos(a)*R+Math.cos(b)*d,Math.sin(a)*R+Math.sin(b)*d*.8,1.4+r()*2.6,0,7);c.fill()}}c.globalAlpha=1;
  wood(IN,0,0,4,'#4a1f0c');
  // years 1 to 4 burnt into the wood
  c.textAlign='center';c.font=font(38,800);for(let k=1;k<5;k++){const q=(yr(k)-31)*Math.SQRT1_2;c.fillStyle='rgba(255,226,176,.65)';c.fillText(k,q+1.5,-q+15.5);c.fillStyle='#431b08';c.fillText(k,q,-q+13.5)}
  // the core: the cut root end with its filling, as seen under the microscope
  const f=fieldS.bake(),w=crF.bake(),q=.316;c.save();c.shadowColor='rgba(20,6,4,.8)';c.shadowBlur=20*LO;c.shadowOffsetX=6*LO;c.shadowOffsetY=10*LO;trace(c,G.tf(seg(28),{x:0,y:0,s:q}));c.fillStyle='#1c3f86';c.fill();c.restore();c.save();c.scale(q,q);trace(c,seg(28));c.clip();c.drawImage(f.face,f.x,f.y,f.w,f.h);c.restore();c.save();c.scale(q,q);c.drawImage(w.face,w.x,w.y,w.w,w.h);c.restore();
  const v=c.createRadialGradient(-150,-170,120,0,0,780);v.addColorStop(0,'rgba(255,226,170,.22)');v.addColorStop(.4,'rgba(255,220,160,0)');v.addColorStop(.62,'rgba(10,8,34,.10)');v.addColorStop(1,'rgba(6,6,30,.46)');c.fillStyle=v;c.fillRect(-800,-800,1600,1600)}});
 const ring5=S.paper(G.add(ringS(yr(5)+13),ringS(yr(5)-10)),{px:0,py:0,color:'#f2c14b',to:'#a96f16',lift:9,thick:3,rough:.3,plies:0,paint:c=>{M.foil(c,-460,-460,920,920,{a:.6,angle:-32});M.lines(c,[ringS(yr(5)+7)[0].concat([ringS(yr(5)+7)[0][0]]),ringS(yr(5)-4)[0].concat([ringS(yr(5)-4)[0][0]])],{color:'#7a4508',w:1.8,a:.75})}});
 // bracket fungi on the bark
 const fungi=free([700,-60,900,300],c=>{for(const[a,R,q,rt]of[[5.5,800,34,2],[10.5,806,52,14],[16.2,800,40,12]]){const x=Math.cos(a*RAD)*R,y=Math.sin(a*RAD)*R;[1,.8,.58,.34].forEach((k,i)=>M.cut(c,G.tf([[...[...Array(19)].map((_,j)=>[q*k*Math.cos((-90+j*10)*RAD),q*.78*k*Math.sin((-90+j*10)*RAD)]),[-8,q*.6*k],[-8,-q*.6*k]]],{x,y,rot:rt}),{color:['#f6e6c6','#e9a45c','#c96f3a','#8f4630'][i],to:['#cdb08a','#b9682e','#8a4322','#4f2420'][i],lift:i?3:8,rough:1}))}},{lift:16});
 const med5=S.paper(G.ellipse(0,0,55),{px:0,py:0,color:'#ffd363',to:'#b2741a',lift:20,thick:6,rough:.2,plies:0,res:1.6,paint:c=>{M.foil(c,-56,-56,112,112,{a:.55,angle:-28});M.lines(c,[G.ellipse(0,0,46,46,60)[0].concat([[46,0]])],{color:'#6b3d08',w:2.4,a:.8});for(let i=0;i<30;i++){const a=i*12*RAD;M.lines(c,[[[Math.cos(a)*48,Math.sin(a)*48],[Math.cos(a)*53,Math.sin(a)*53]]],{color:'#6b3d08',w:2,a:.7})}c.textAlign='center';c.font=font(72,800);c.fillStyle='rgba(255,246,214,.8)';c.fillText('5',1.6,27.5);c.fillStyle='#3d2004';c.fillText('5',0,26)}});med5.set(-1,{x:yr(5)*Math.SQRT1_2,y:-yr(5)*Math.SQRT1_2});
 // light that runs round the gold ring, and out through the later years
 const run5=S.dyn((c,t)=>{c.lineCap='round';c.globalCompositeOperation='screen';for(const[t0,d,al]of[[tMe-.1,.9,.8],[t5-.05,.75,1]]){const u=(t-t0)/d;if(u>0&&u<1.25){for(let i=0;i<26;i++){const a=-2.6+u*TAU-i*.035,q=rr(a,yr(5)+1,0),k=(1-i/26)*al*clamp((1.25-u)*4);c.fillStyle=`rgba(255,244,196,${k*.55})`;c.beginPath();c.arc(Math.cos(a)*q,Math.sin(a)*q,15-i*.35,0,7);c.fill()}}}
  for(let k=1;k<=5;k++){const u=(t-(tYr+(k-1)*.19))/.5;if(u<=0||u>=1)continue;c.strokeStyle=`rgba(255,236,170,${Math.sin(u*Math.PI)*.9})`;c.lineWidth=7;c.beginPath();const p=ringS(yr(k)-3,0,120)[0];p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.stroke()}
  for(let k=6;k<=10;k++){const u=(t-(tLg-.12+(k-6)*.1))/.6;if(u<=0||u>=1)continue;c.strokeStyle=`rgba(170,200,255,${Math.sin(u*Math.PI)*.75})`;c.lineWidth=5;c.beginPath();const p=ringS(yr(k)-3,1,120)[0];p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.stroke()}c.globalCompositeOperation='source-over'},{});
 wheel.add(disc,fungi,ring5,run5,med5);
 // it rolls in on 'Time', rocks once and stays; at the end it rolls on
 wheel.set(-1,{x:CX8+PAN,y:CY8,rot:PAN/806/RAD}).to(b8-.24,{x:CX8,rot:0},1.05,'soft').to(b8+.74,{x:CX8+17,rot:1.3},.2,'sine').to(b8+.94,{x:CX8,rot:0},.55,'spring');s8a.set(-1,{x:PAN}).to(b8-.24,{x:0},1.05,'soft');S.sfx(b8-.24,'slide',.9);S.sfx(b8+.6,'thud',.8);
 wheel.to(b9-.22,{x:CX8-PAN,rot:-PAN/806/RAD},.85,'io');for(const n of[s8a,s8b])n.to(b9-.22,{x:-PAN},.85,'io');S.sfx(b9-.22,'slide',.9);
 const cool8=S.glow({x:870,y:1010,r:400,color:'#7fa6ff',a:0});cool8.to(tLo,{a:.42},.5,'soft').to(t80+.3,{a:.24},.5);const warm8=S.glow({x:470,y:940,r:360,color:'#ffd08a',a:0});warm8.to(tMe,{a:.3},.4,'soft').to(tLo,{a:.14},.5);
 const n90=num('90%',517,1004,132,'#ffdb78',{edge:'#5e2c06',to:'#f0a92e'}),n80b=num('80%',862,1004,132,'#ffdb78',{edge:'#3a1a10',to:'#f0a92e'});
 n90.from(tMe,{s:1.7,y:'-=80',a:0},.26,'in');S.sfx(tMe+.24,'thud',.8);n80b.from(t80-.06,{s:1.7,y:'-=80',a:0},.26,'in');S.sfx(t80+.18,'thud',1);
 const tg8=[S.tag('under 5 years',{size:37,color:'#fdeecb',ink:'#3d2004',x:517,y:1104,lift:12}),S.tag('5 years or more',{size:37,color:'#24345f',ink:'enamel',x:862,y:1104,lift:12})];tg8[0].from(tMe+.22,{s:0},.35,'back');tg8[1].from(t5,{s:0},.35,'back');for(let k=1;k<=5;k++)S.sfx(tYr+(k-1)*.19+.12,'tick',.45);med5.to(tYr+.9,{s:1.18},.1,'out').to(tYr+1,{s:1},.45,'spring').to(t5-.02,{s:1.28},.12,'out').to(t5+.1,{s:1},.5,'spring');S.sfx(t5,'tick',.9);
 s8b.add(cool8,warm8,n90,n80b,...tg8);
 // leaves close to the lens
 const leaves=(d,L,o={})=>S.group({z:58,order:43,...o});
 const lf8=[free([-190,1040,210,1480],c=>{leafD(c,20,1510,330,70,-10,'#0c2f33',{lift:16,vein:'#5f9a90'});leafD(c,-80,1480,370,80,36,'#113d3c',{lift:16,vein:'#6faa9c'});leafD(c,-130,1410,270,64,60,'#0e3438',{lift:16,vein:'#5f9a90'})},{lift:36,z:58}),free([850,500,1260,860],c=>{leafD(c,1200,520,330,70,-136,'#113b40',{lift:16,vein:'#6faa9c'});leafD(c,1240,650,280,60,-102,'#0c2c33',{lift:16,vein:'#5f9a90'});leafD(c,1110,490,230,52,-158,'#164a49',{lift:16,vein:'#6faa9c'})},{lift:36,z:58})];
 lf8.forEach((n,i)=>{n.o.order=43;n.show(b8-.3).hide(b9+.6);n.set(-1,{x:i?PAN*1.1:PAN*1.1}).to(b8-.24,{x:0},1.12,'soft').to(b9-.24,{x:-PAN*1.15},.85,'io');n.sway({rot:.5,period:5+i,phase:i*.4})});
 g7.hide(b8+.86);

 // ================================================================== shot 9: what the patient sees. Upper front teeth, the operated one cut open, healed, and a tag that promises too much
 const tBe=S.at('b9','better'),tBut=S.at('b9','tell'),t9=S.at('b9','94%'),tEa=S.at('b9','early'),tSel=S.at('b9','selected'),tLi=S.at('b9','lifetime'),X9=300,Y9=1230;
 const g9=S.group({order:28});g9.show(b9-.3).set(-1,{x:PAN}).to(b9-.22,{x:0},.85,'io');
 const hF=tab([[-400,64],[-300,84],[-200,101],[-100,115],[0,127],[60,133],[120,146],[200,163],[300,172]]),cF=tab([[-400,14],[-200,16],[0,20],[60,24],[120,36],[200,48],[300,54]]),eF=tab([[-400,9],[50,11],[66,12],[120,30],[200,50],[300,60]]);
 const at9=p=>p.map(([x,y])=>[X9+x,Y9+y]),tooth=(q=0,top=-400)=>[at9([...ys(y=>-hF(y)-q,300,top),...ys(y=>hF(y)+q,top,300)])];
 const inner9=S.paper(G.rect(80,560,440,900),{color:'#eccd94',to:'#c08f52',lift:0,shadow:0,thick:0,rough:0,rim:0,plies:0,paint:c=>{const heal=G.blob(X9,784,122,116,{seed:6,amp:.09}),R=G.rect(80,560,440,900);
  M.trabecle(c,R,{seed:51,pitch:46,open:.95,strut:.2,mid:'#a86f3a',mid2:'#7c4e27',deep:'#3f2013',keep:([x,y])=>{const v=y-Y9;return!(v>-430&&Math.abs(x-X9)<hF(clamp(v,-400,300))+44)}});
  // new bone in the old crypt: a finer, paler weave
  M.cut(c,heal,{color:'#fbe6b4',to:'#e6bf7a',lift:3,rough:3});inside(c,heal,()=>{M.trabecle(c,heal,{seed:83,pitch:25,open:.78,strut:.3,mid:'#d39c58',mid2:'#b57c40',deep:'#8a5628',keep:([x,y])=>Math.hypot(x-X9,y-784)<104});for(let i=0;i<26;i++){const a=i/26*TAU+.1,r0=122,r1=74+(i*37%23);stroke(c,sm([[X9+Math.cos(a)*r0,784+Math.sin(a)*r0*.95],[X9+Math.cos(a+.12)*(r0+r1)/2,784+Math.sin(a+.12)*(r0+r1)/2],[X9+Math.cos(a+.05)*r1,784+Math.sin(a+.05)*r1]]),3.6,'rgba(255,240,206,.75)')}});
  // lamina dura, then the ligament with its fibres
  const soc=(q,top)=>at9([...ys(y=>-hF(y)-q,300,top),[-hF(top)*.55,top-q*.9],[hF(top)*.55,top-q*.9],...ys(y=>hF(y)+q,top,300)]);
  M.cut(c,[soc(33,-400)],{color:'#fdf0cf',to:'#d9b272',lift:7,rough:1.2});M.cut(c,[soc(24,-400)],{color:'#efd29a',to:'#c99c58',lift:4,rough:.8});M.hole(c,[soc(15,-400)],{color:'#8d3f33',to:'#5a2424',depth:8,rough:.5});
  const A=[],Bq=[];for(let y=-396;y<230;y+=4.6)for(const d of[-1,1])((y/4.6|0)&1?A:Bq).push([[X9+d*(hF(y)-1),Y9+y],[X9+d*(hF(y)+15),Y9+y-7]]);for(let x=-60;x<=60;x+=5)A.push([[X9+x,Y9-399],[X9+x*1.1,Y9-413]]);M.lines(c,A,{color:'#f3b096',w:1.9,a:.95});M.lines(c,Bq,{color:'#d36f58',w:1.7,a:.9})}});
 g9.add(inner9);
 // the bone hole of the operation. It fills from its walls inwards
 const crypt9=free([X9-140,650,X9+140,930],c=>{['#a8583c','#7f3a2e','#552426','#35161d','#1d0c14'].forEach((q,i)=>M.hole(c,G.blob(X9+i*2,786+i*4,118-i*17,110-i*17,{seed:6+i*0,amp:.07+i*.012}),{color:q,to:mix(q,'ink',.3),depth:10,rough:1.6,lip:'rgba(255,218,176,.45)'}));M.vessels(c,{from:[X9-104,770],dir:12,len:70,w:6,color:'#c9403a',seed:4,depth:2,curl:1.2,lift:2.4});M.vessels(c,{from:[X9+100,740],dir:150,len:66,w:6,color:'#c9403a',seed:7,depth:2,curl:1.2,lift:2.4})},{shadow:0,lift:0});crypt9.px=X9;crypt9.py=808;g9.add(crypt9);
 crypt9.to(tBe-.1,{s:.62},.42,'io').to(tBe+.36,{s:.02},.62,'io').hide(tBe+1);S.sfx(tBe-.05,'slide',.5);S.sfx(tBe+.86,'pop',.7);
 const tooth9=S.paper(tooth(),{color:'#fdf7ea',to:'#d6d2cc',lift:24,thick:8,rough:.6,plies:0,seed:93,res:1.5,paint:c=>{
  M.cut(c,[at9([...ys(y=>-hF(y)-4,66,-404),...ys(y=>hF(y)+4,-404,66)])],{color:'#dcb074',to:'#a97a42',lift:2,rough:.4});for(const d of[-1,1])[7.5,4.8,2.4].forEach((w,i)=>stroke(c,at9(ys(y=>d*(hF(y)-1),-398,62)),2*w,i&1?'#b98850':'#ecca92',.85));
  const dn=(q,top)=>[at9([...ys(y=>-lerp(hF(y)-eF(y),cF(y),q),300,top),...ys(y=>lerp(hF(y)-eF(y),cF(y),q),top,300)])];
  M.hole(c,dn(0,-396),{color:'#fdeac0',to:'#e6c080',depth:6,rough:.6,lip:'rgba(255,250,230,.8)'});M.hole(c,dn(.42,-384),{color:'#f2d092',to:'#d8a864',depth:7,rough:.8,lip:'rgba(255,246,216,.7)'});M.hole(c,dn(.72,-372),{color:'#e0b36e',to:'#bb8444',depth:7,rough:.8,lip:'rgba(255,240,205,.6)'});
  const A=[],Bq=[];for(let y=-392,i=0;y<300;y+=5.2,i++)for(const d of[-1,1]){const p=[],w0=cF(y)+3,w1=hF(y)-eF(y)-3;for(let j=0;j<=8;j++){const u=j/8;p.push([d*lerp(w0,w1,u),y+8-u*15+Math.sin(u*6.283)*3.2])}(i&1?A:Bq).push(at9(p))}inside(c,dn(0,-396),()=>{M.lines(c,A,{color:'#7a4a1c',w:1.1,a:.42});M.lines(c,Bq,{color:'#fff6de',w:1.1,a:.5})});
  // enamel rods and the bright cap
  {const E1=[];for(let y=84;y<300;y+=7)for(const d of[-1,1])E1.push(at9([[d*(hF(y)-eF(y)+3),y+4],[d*(hF(y)-3),y-6]]));M.lines(c,E1,{color:'#9fb0c4',w:1.2,a:.5})}
  const can=(q,a,b)=>[at9([...ys(y=>-cF(y)-q,b,a),...ys(y=>cF(y)+q,a,b)])];M.cut(c,can(6,-390,300),{color:'#fff0cf',to:'#eacb93',lift:3,rough:.3});M.hole(c,can(0,-402,300),{color:'#f59a4d',to:'#c8602a',depth:6,rough:.3,lip:'rgba(255,238,210,.75)',paint:q=>{stroke(q,at9(ys(y=>-cF(y)*.4,-400,40)),4,'rgba(255,240,214,.7)');stroke(q,at9(ys(y=>cF(y)*.45,-400,40)),2,'rgba(120,48,10,.5)')}});
  M.cut(c,can(1,52,300),{color:'#eef4f6',to:'#c2d0d8',lift:4,rough:.4});
  M.hole(c,[at9([[-19,-406],[19,-406],[19,-292],[10,-280],[-10,-280],[-19,-292]])],{color:'#6d3c1a',to:'#2c140a',depth:7,rough:.2});
  M.cut(c,[[[X9-70,Y9-408],[X9+70,Y9-408],[X9+70,Y9-390],[X9-70,Y9-390]]],{color:'#fffaf0',to:'#f6e2b8',lift:4,rough:.4});
  const g=c.createLinearGradient(0,Y9+40,0,Y9+190);g.addColorStop(0,'rgba(12,16,44,0)');g.addColorStop(1,'rgba(12,16,44,.62)');c.fillStyle=g;c.fillRect(0,Y9+20,620,300)}});
 const cp9=creamPlug({res:2.2});cp9.set(-1,{x:X9,y:Y9-400,s:1.07});g9.add(tooth9,cp9);
 // facial plate of the upper jaw with two windows: the neat new one and the ragged old one
 const winA=[sm([[X9-168,1480],[X9-172,1235],[X9-182,1110],[X9-186,960],[X9-184,810],[X9-150,690],[X9-74,630],[X9,614],[X9+74,630],[X9+146,690],[X9+172,810],[X9+172,960],[X9+168,1110],[X9+166,1235],[X9+166,1480]])],winB=G.blob(736,850,133,124,{seed:12,amp:.13,lobes:7});
 const old9=S.paper(G.rect(552,690,340,320),{color:'#3a2a36',to:'#12101f',lift:0,shadow:0,thick:0,rough:0,rim:0,plies:0,paint:c=>{['#8f94a4','#6b7188','#474d66','#2a2f48','#181c31'].forEach((q,i)=>M.hole(c,G.blob(736+i*3,850+i*4,131-i*19,122-i*18,{seed:12,amp:.13,lobes:7}),{color:q,to:mix(q,'ink',.3),depth:10,rough:2,lip:'rgba(222,232,248,.35)'}));
  // steep bevel seen from the front: the cut face looks at you, with its silver filling
  M.cut(c,G.ellipse(736,922,65,104),{color:'#c4b190',to:'#7f7364',lift:14,rough:.8});M.cut(c,G.ellipse(736,922,56,94),{color:'#e2d3b4',to:'#a79a84',lift:4,rough:.6});for(let i=0;i<4;i++)M.lines(c,[G.ellipse(736,922,50-i*7,86-i*12,60)[0]],{color:'#6b5d4c',w:1.6,a:.5});M.cut(c,G.blob(736,906,26,30,{seed:9,amp:.09,lobes:7}),{color:'#b4bcc8',to:'#59637a',lift:4,rough:1.8,paint:q=>{const u=rng(6);for(let i=0;i<40;i++){q.fillStyle=u()>.5?'rgba(255,255,255,.3)':'rgba(20,28,46,.35)';q.beginPath();q.arc(710+u()*52,876+u()*60,1+u()*3.4,0,7);q.fill()}}})}});
 const plate9=S.paper(G.add(G.rect(-230,430,1470,1070),winA,winB),{color:'#efd3a0',to:'#b98a54',lift:26,thick:11,rough:1.2,plies:0,paint:c=>{const r=rng(17);
  // the roots behind push the bone out in soft ridges
  for(const[x,w,a]of[[-4,105,.55],[948,112,.6],[1230,120,.55]])for(const[dx,col,k]of[[-.32,'255,244,212',a],[.62,'84,42,18',a*.8]]){c.save();c.translate(x+dx*w,1010);c.scale(w*.62/300,1.05);const g=c.createRadialGradient(0,0,0,0,0,300);g.addColorStop(0,`rgba(${col},${k})`);g.addColorStop(.5,`rgba(${col},${k*.55})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(-300,-300,600,600);c.restore()}
  band(c,sm(winA[0].filter((_,i)=>i%5===0)),20,['#fff2d2','#e8cb93','#fbe7bd'],{lift:6});inside(c,G.add(G.rect(-160,430,1400,1070),winB),()=>band(c,winB[0].concat([winB[0][0]]),15,['#d9d6d2','#a9a6aa'],{lift:5}));
  const A=[];for(let i=0;i<260;i++){const x=-150+r()*1380,y=520+r()*720,l=18+r()*46;A.push(sm([[x,y],[x+(r()-.5)*7,y+l*.5],[x+(r()-.5)*9,y+l]]))}M.lines(c,A,{color:'#7a4c22',w:1.5,a:.38,emboss:.5});
  for(let i=0;i<150;i++){const x=-150+r()*1380,y=560+r()*500;c.fillStyle=`rgba(94,53,23,${.25+r()*.3})`;c.beginPath();c.ellipse(x,y,1+r()*1.6,1.6+r()*3,0,0,7);c.fill()}
  // the seam in the midline of the upper jaw
  {const p=[];for(let y=560;y<1260;y+=9)p.push([520+tn2(y/11)*13+tn(y/60)*10,y]);M.lines(c,[p],{color:'#5a3318',w:3,a:.75,emboss:.7})}
  const v=c.createRadialGradient(300,900,230,300,900,900);v.addColorStop(0,'rgba(255,236,190,.16)');v.addColorStop(.4,'rgba(60,30,30,.06)');v.addColorStop(1,'rgba(40,18,40,.6)');c.fillStyle=v;c.fillRect(-230,430,1470,1070)}});
 g9.add(old9,plate9);
 const crown9=(cx,hwC,y0)=>{const f=tab([[-40,hwC*.72],[40,hwC*.78],[120,hwC*.88],[200,hwC*.96],[300,hwC]]);return S.paper([[...ys(y=>cx-f(y),300,-40),...ys(y=>cx+f(y),-40,300)].map(([x,y])=>[x,y0+y])],{color:'#fdf6e6',to:'#cfd6e0',lift:20,thick:8,rough:.5,plies:0,paint:c=>{let g=c.createLinearGradient(0,y0-20,0,y0+130);g.addColorStop(0,'rgba(222,170,96,.62)');g.addColorStop(1,'rgba(240,214,160,0)');c.fillStyle=g;c.fillRect(cx-hwC,y0-60,2*hwC,220);
   for(const[u,w,a]of[[-.62,.22,.75],[-.05,.2,.5],[.5,.16,.35]]){g=c.createLinearGradient(cx+(u-w)*hwC,0,cx+(u+w)*hwC,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(cx-hwC,y0-40,2*hwC,360)}for(const u of[-.34,.24]){g=c.createLinearGradient(cx+(u-.16)*hwC,0,cx+(u+.16)*hwC,0);g.addColorStop(0,'rgba(110,120,150,0)');g.addColorStop(.5,'rgba(120,128,160,.2)');g.addColorStop(1,'rgba(110,120,150,0)');c.fillStyle=g;c.fillRect(cx-hwC,y0-40,2*hwC,360)}
   const A=[];for(let i=0;i<17;i++){const y=y0+4+i*8;A.push(sm([[cx-hwC,y+26],[cx-hwC*.5,y+6],[cx,y],[cx+hwC*.5,y+6],[cx+hwC,y+26]]))}M.lines(c,A,{color:'#a08050',w:1.1,a:.16,emboss:.6});
   g=c.createLinearGradient(0,y0+64,0,y0+176);g.addColorStop(0,'rgba(12,16,44,0)');g.addColorStop(1,'rgba(12,16,44,.6)');c.fillStyle=g;c.fillRect(cx-hwC-20,y0,2*hwC+40,320)}})};
 g9.add(crown9(-4,128,1246),crown9(644,170,1236),crown9(948,130,1250),crown9(1236,154,1226));
 const gumT=(x)=>1104+tn2(x/90)*18+tn(x/37)*6,gumP={color:'#e48a8c',to:'#a5434f',lift:22,thick:10,rough:1.2,plies:0,paint:c=>{const r=rng(21);
  const e1=[],e2=[];for(let x=-160;x<=1260;x+=16)(x<X9?e1:e2).push([x,gumT(x)]);for(const e of[e1.filter(p=>p[0]<118),e2.filter(p=>p[0]>482)])band(c,e,22,['#f9c4bc','#d9757c','#f0a6a4'],{lift:5});
  for(let i=0;i<8;i++)M.vessels(c,{from:[-90+i*172+(i>1?120:0),1122+r()*10],dir:84+r()*14,len:74+r()*34,w:5,color:'#b2323f',seed:i+3,depth:3,curl:1,lift:1.6,a:.65});
  for(let i=0;i<900;i++){const x=-150+r()*1400,y=1100+r()*200;c.fillStyle=i&1?'rgba(126,30,50,.22)':'rgba(255,226,220,.26)';c.beginPath();c.ellipse(x,y,2.1,1.6,0,0,7);c.fill()}
  // grey stain an old silver filling can leave
  const g=c.createRadialGradient(738,1160,4,738,1160,56);g.addColorStop(0,'rgba(58,66,98,.5)');g.addColorStop(1,'rgba(58,66,98,0)');c.fillStyle=g;c.fillRect(650,1090,160,140);
  const v=c.createLinearGradient(0,1240,0,1404);v.addColorStop(0,'rgba(20,10,40,0)');v.addColorStop(1,'rgba(20,10,40,.66)');c.fillStyle=v;c.fillRect(-160,1240,1420,240)}};
 const topL=[],topR=[];for(let x=-160;x<=104;x+=12)topL.push([x,gumT(x)]);for(let x=496;x<=1260;x+=12)topR.push([x,gumT(x)]);
 const gumL=S.paper([[...topL,...sm([[104,gumT(104)],[110,1120],[122,1190],[150,1246],[166,1296],[158,1356],[146,1420],[138,1480]]),...sm([[118,1480],[104,1400],[92,1330],[58,1270],[-4,1244],[-66,1270],[-104,1340],[-136,1480]]),[-160,1480]]],{...gumP,seed:31});
 const gumR=S.paper([[...topR,[1260,1220],...sm([[1236,1220],[1150,1252],[1108,1330],[1094,1410],[1084,1480]]),...sm([[1074,1480],[1062,1410],[1044,1340],[1010,1276],[948,1246],[886,1276],[850,1340],[832,1410],[822,1480]]),...sm([[808,1480],[796,1400],[776,1330],[730,1262],[644,1232],[558,1262],[512,1330],[492,1400],[478,1480]]),...sm([[462,1480],[454,1420],[442,1356],[434,1296],[450,1246],[478,1190],[490,1120],[496,gumT(496)]])]],{...gumP,seed:32});
 g9.add(gumL,gumR);
 const warm9=S.glow({x:X9,y:850,r:430,color:'#ffd58a',a:.2});warm9.to(tBe,{a:.55},.6,'soft').to(tBut,{a:.32},.6);g9.add(warm9);const pl9=S.glow({x:X9,y:890,r:130,color:'#fff0c0',a:0});pl9.to(S.at('b9','microsurgery')+.35,{a:.9},.25,'out').to(b9+1.2,{a:.25},.6);g9.add(pl9);
 // the tag: 94%, for life. Then the small print goes on and the promise comes off
 const TX=806,TY=556,tY=x=>486+tn(x/46+7)*13+tn2(x/13)*5,tagO=[[-226,122],[-184,84],[184,84],[226,122]],nv={color:'#22376b',to:'#0f1a3b',thick:7,rough:.5,plies:0};
 const tagP=(half)=>c=>{M.foil(c,-240,70,480,560,{a:.12,angle:-30});const fr=[[-206,132],[-174,102],[174,102],[206,132],[206,592],[-206,592],[-206,132]];M.lines(c,[fr],{color:'#f2c65c',w:3.4,a:.95,emboss:.5});M.lines(c,[fr.map(([x,y])=>[x*.955,lerp(y,350,.04)])],{color:'#f2c65c',w:1.4,a:.7,emboss:.4});
  M.cut(c,G.add(G.ellipse(0,126,25),G.ellipse(0,126,13)),{color:'#f6cf6a',to:'#a56a16',lift:5,rough:0});M.hole(c,G.ellipse(0,126,13),{color:'#0a1026',depth:4,rough:0});
  for(let i=0;i<21;i++){c.fillStyle='rgba(6,10,28,.75)';c.beginPath();c.arc(-200+i*20,487,3.1,0,7);c.fill();c.fillStyle='rgba(255,240,200,.35)';c.beginPath();c.arc(-199.2+i*20,488.4,2.6,.2,2.6);c.fill()}
  c.textAlign='center';c.font=font(72,800);c.fillStyle='rgba(4,8,26,.8)';c.fillText('for life',2,566);c.fillStyle='#ffd566';c.fillText('for life',0,563)};
 const tagG=S.group({px:0,py:0});tagG.set(-1,{x:TX,y:TY});
 const cord=S.paper([[...ys(y=>-3.2+Math.sin(y*.2)*.6,0,124,6),...ys(y=>3.2+Math.sin(y*.2)*.6,124,0,6)]],{color:'#f2c65c',to:'#a56a16',lift:8,thick:2,rough:.4,paint:c=>{for(let y=0;y<126;y+=8)M.lines(c,[[[-4,y+4],[4,y]]],{color:'#7a4508',w:1.8,a:.7})}});
 const whole=S.paper([[...tagO,[226,612],[-226,612]]],{...nv,lift:30,px:0,py:0,paint:tagP()});
 const tornT=S.paper([[...tagO,[226,tY(226)+13],...ys(y=>y,226,-226,5).map(([x])=>[x,tY(x)+9+Math.abs(tn2(x/9+4))*12])]],{color:'#fbf7ec',to:'#d9d2c0',lift:30,thick:4,rough:1,px:0,py:0,plies:0}),topT=S.paper([[...tagO,...ys(y=>y,226,-226,5).map(([x])=>[x,tY(x)])]],{...nv,lift:2,shadow:0,thick:0,px:0,py:0,paint:tagP()});
 const strip9=S.group({px:-200,py:540});strip9.add(S.paper([[...ys(y=>y,-226,226,5).map(([x])=>[x,tY(x)-9-Math.abs(tn2(x/8+9))*11]),[226,612],[-226,612]]],{color:'#fbf7ec',to:'#d9d2c0',lift:26,thick:4,rough:1,px:0,py:0,plies:0}),S.paper([[...ys(y=>y,-226,226,5).map(([x])=>[x,tY(x)]),[226,612],[-226,612]]],{...nv,lift:2,shadow:0,thick:0,px:0,py:0,paint:tagP()}));
 whole.hide(tLi);for(const n of[tornT,topT,strip9])n.show(tLi);
 const n94b=num('94%',0,240,182,'#ffd566',{edge:'#8a4f0c',to:'#eda52c'});
 const lab9=(t,y,rot)=>S.tag(t,{size:47,color:'#fdf1d4',ink:'#22160c',x:0,y,rot,r:7,lift:13,thick:3}),l1=lab9('early results',366,-1.4),l2=lab9('selected cases',432,1.1);
 tagG.add(cord,strip9,whole,tornT,topT,n94b,l1,l2);
 tagG.set(-1,{y:TY-900,rot:9}).to(tBut-.35,{y:TY},.62,'soft').to(tBut-.2,{rot:-5},.5,'io').to(tBut+.3,{rot:2.6},.5,'sine').to(tBut+.8,{rot:0},.55,'sine');S.sfx(tBut-.35,'whoosh',.6);
 n94b.to(t9-.02,{s:1.16},.12,'out').to(t9+.1,{s:1},.5,'spring');S.sfx(t9,'thud',.8);
 l1.from(tEa-.06,{s:1.7,a:0,y:'-=40'},.22,'in');S.sfx(tEa+.14,'tap',.9);l2.from(tSel-.06,{s:1.7,a:0,y:'-=40'},.22,'in');S.sfx(tSel+.14,'tap',.9);
 tagG.to(tEa+.15,{rot:.9},.07,'out').to(tEa+.22,{rot:0},.4,'spring').to(tSel+.15,{rot:-.9},.07,'out').to(tSel+.22,{rot:0},.4,'spring').to(tLi,{rot:1.8},.1,'out').to(tLi+.12,{rot:0},.75,'spring');
 strip9.to(tLi,{rot:17},.2,'out').to(tLi+.18,{y:820,x:-40,rot:58},.62,'in').hide(tLi+.85);S.sfx(tLi-.02,'tear',1);S.sfx(tLi+.7,'drop',.5);
 g9.add(tagG);
 // lips, close to the lens
 const lip=d=>{const X=x=>d<0?x:1080-x,mx=p=>sm(p.map(([x,y])=>[X(x),y])),e=mx([[120,480],[74,600],[34,740],[10,900],[2,1080],[8,1260],[26,1420]]),o=mx([[-566,470],[-604,620],[-572,780],[-616,950],[-580,1110],[-622,1270],[-590,1420],[-600,1510]]);
  return S.paper([[...e,[X(26),1510],...o.slice().reverse()]],{color:'#6a2a45',to:'#220a18',lift:40,thick:14,rough:1.2,z:54,order:43,plies:0,paint:c=>{const r=rng(61),at=(p,y)=>p[Math.floor(clamp((y-480)/940)*(p.length-1))][0];
   for(let k=0;k<6;k++){const x=-70-k*62;M.lines(c,[mx([[x,480],[x-18-r()*16,700],[x+12+r()*14,930],[x-14-r()*18,1170],[x+8,1500]])],{color:'#3a1024',w:20,a:.42,emboss:.85})}
   band(c,o,186,['#8c3450','#ad4f69','#c9708a'],{lift:9});const C=[];for(let y=486;y<1490;y+=19+r()*9){const x=at(o,y),l=70+r()*120;C.push(sm([[x-d*(14+r()*30),y],[x-d*l*.6,y+7-r()*14],[x-d*(l+16),y+10-r()*20]]))}M.lines(c,C,{color:'#571832',w:5,a:.6,emboss:.75,taper:true});
   for(let i=0;i<9;i++)M.vessels(c,{from:[X(-90-(i%3)*106-r()*30),520+Math.floor(i/3)*320+r()*90],dir:(i&1?80:100)+r()*20,len:120+r()*50,w:8,color:'#b23a52',seed:i+41,depth:3,curl:1.3,lift:3,a:.9});
   for(let i=0;i<46;i++){const x=-40-r()*340,y=500+r()*920,q=6+r()*7;M.cut(c,G.ellipse(X(x),y,q,q*.86),{color:'#8c4260',to:'#4c1a31',lift:3,rough:.2})}
   band(c,e,20,['#b45a76','#7d3250'],{lift:7});const A=[];for(let i=0;i<30;i++){const y=520+i*31,k=at(e,y);A.push(sm([[k+d*22,y],[k+d*48,y+6],[k+d*88,y+20]]))}M.lines(c,A,{color:'#1d0611',w:3.4,a:.45,emboss:.35,taper:true});
   for(const[x,y,q]of[[-150,700,150],[-300,1010,170],[-520,820,120]]){const g=c.createRadialGradient(X(x),y,4,X(x),y,q);g.addColorStop(0,'rgba(255,214,222,.26)');g.addColorStop(1,'rgba(255,214,222,0)');c.fillStyle=g;c.fillRect(X(x)-q,y-q,2*q,2*q)}}})};
 const lp=[lip(-1),lip(1)];lp.forEach((n,i)=>n.show(b9-.3).set(-1,{x:PAN*1.12}).to(b9-.2,{x:0},.9,'io'));
};
