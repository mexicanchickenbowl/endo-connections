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
  inside(c,cav,()=>{const r=rng(12+o*7);
   if(cc<.5)for(let i=0;i<16;i++){const x=-190+r()*300,y=-120+r()*110;c.fillStyle='rgba(214,52,48,.75)';c.beginPath();c.arc(x,y,1.2+r()*2.4,0,7);c.fill()}});
  // ligament: one smooth thin band, no strokes
  for(const d of[-1,1]){const y0=d<0?sill(o)+16:crypt(o).pop()[1]-6,sh=(a,b)=>{c.beginPath();[...ys(y=>d*(hw(y)+a),y0,BOT),...ys(y=>d*(hw(y)+b),BOT,y0)].forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill()};c.fillStyle=T('#8d4038');sh(-3,GAP+3);c.fillStyle=T('#cf7a68');sh(3,GAP-1);c.fillStyle=T('#e39a84');sh(5,GAP-5)}};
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
  inside(c,rootS(b,14,2),()=>{const A=[],C=[];for(let y=-150,i=0;y<BOT;y+=5.4,i++)for(const d of[-1,1]){const w=hw(y),q=[];for(let j=0;j<=8;j++){const u=j/8;q.push([d*lerp(cwd(y)+4,w-13,u),y+10-u*16+Math.sin(u*6.283)*3.6])}(i%2?A:C).push(q)}M.lines(c,A,{color:'#7a4a1c',w:1.1,a:.16});M.lines(c,C,{color:'#fff6de',w:1.1,a:.2})});
  M.cut(c,canalS(b,6,8),{color:T('#fff0cf'),to:T('#eacb93'),lift:3,rough:.4});
  M.hole(c,canalS(b,0,-4),{color:T('#f59a4d'),to:T('#c8602a'),depth:6,rough:.3,lip:'rgba(255,238,210,.75)',paint:q=>{stroke(q,ys(y=>-cwd(y)*.38,-140,BOT),4,'rgba(255,240,214,.7)');stroke(q,ys(y=>cwd(y)*.45,-140,BOT),2,'rgba(120,48,10,.5)')}});
  // the cut face itself: a clean lit facet
  const L=[-hw(cutL(b)),cutL(b)],Rr=[hw(cutR(b)),cutR(b)];inside(c,s,()=>{M.cut(c,[[[L[0]-6,L[1]-8],[Rr[0]+6,Rr[1]-8],[Rr[0]+6,Rr[1]+11],[L[0]-6,L[1]+11]]],{color:T('#fffaf0'),to:T('#f6e2b8'),lift:4,rough:.5})})};
 // stacked sheets of one half of the picture. x0,y0 place the axis and the level cut; d=-1 mirrors it
 const siteAt=(g,{x0,y0,k=1,d=1,o,b,cold=false,R,seed,cool=.52,win,tone})=>{const T=tone||(cold?q=>COLD(q,cool*cold):WARM),f=s=>{const q=G.tf(s,{x:x0,y:y0,sx:d*k,sy:k});return win?clipTo(q,win):q},pw=fn=>c=>{c.save();c.translate(x0,y0);c.scale(d*k,k);fn(c);c.restore()},p={};
  const Rl=y=>(R(y0+y*k)-x0)/(d*k);
  p.floor=S.paper(f(cavity(o).concat([[[-hw(sill(o))-GAP-6,sill(o)],[hw(160)+GAP+6,60],[hw(BOT)+GAP+6,BOT],[-hw(BOT)-GAP-6,BOT]]])),{color:mix('#4a2620','#26324d',+cold),to:mix('#241019','#141c33',+cold),lift:14,thick:4,rim:0,rough:0,plies:0,paint:pw(cavityPaint(o,T,cold))});
  p.bone=S.paper(f(boneS(o,Rl)),{color:T('#efd39c'),to:T('#cfa462'),lift:17,thick:6,rough:1.4,plies:0,paint:pw(bonePaint(o,Rl,T,cold,seed))});
  p.root=S.paper(f(rootS(b)),{color:T('dentin'),lift:15,thick:5,rough:.7,plies:0,paint:pw(rootPaint(b,T))});
  g.add(p.floor,p.bone,p.root);return p};
 return{siteAt,rootS,canalS,rootPaint,boneS,bonePaint,cavity,cavityPaint,bowl,crypt,sill}};
 const {siteAt}=anat(),{siteAt:siteTall}=anat(1080);
 // ================================================================== shared: instruments, walls, labels, counted teeth
 const steelTube=(c,p,w,cols=['#e9f0f8','#93a2ba','#3e4c68'])=>{c.save();c.shadowColor='rgba(3,8,28,.55)';c.shadowBlur=12;c.shadowOffsetX=4;c.shadowOffsetY=7;stroke(c,p,w,cols[2]);c.restore();stroke(c,p.map(([x,y])=>[x-w*.05,y-w*.06]),w*.84,cols[1]);stroke(c,p.map(([x,y])=>[x-w*.15,y-w*.17]),w*.42,cols[0]);stroke(c,p.map(([x,y])=>[x-w*.2,y-w*.22]),w*.12,'#ffffff',.9)};
 const burHead=(c,R)=>{const g=c.createRadialGradient(-R*.35,-R*.4,R*.08,0,0,R*1.05);g.addColorStop(0,'#ffffff');g.addColorStop(.3,'#cbd6e4');g.addColorStop(.7,'#76859f');g.addColorStop(1,'#28334c');c.save();c.shadowColor='rgba(3,8,28,.6)';c.shadowBlur=14;c.shadowOffsetX=4;c.shadowOffsetY=8;c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.restore();c.save();c.beginPath();c.arc(0,0,R,0,7);c.clip();for(let i=-5;i<=5;i++){const x=i*R*.3,p=sm([[x-R*.34,-R*1.05],[x-R*.05+i*R*.05,-R*.35],[x+R*.05+i*R*.05,R*.35],[x+R*.34,R*1.05]]);stroke(c,p,R*.13,'rgba(18,26,48,.85)');stroke(c,p.map(([a,b])=>[a-R*.08,b-R*.03]),R*.05,'rgba(255,255,255,.85)')}c.restore();c.strokeStyle='rgba(10,16,34,.6)';c.lineWidth=2;c.beginPath();c.arc(0,0,R-1,0,7);c.stroke()};
 const burN=(R,len,o={})=>free([-R-70,-len-20,R+70,R+20],c=>{steelTube(c,[[0,-len],[0,-R*3.1]],R*.92);M.cut(c,G.rrect(-R*.62,-R*3.9,R*1.24,R*.5,6),{color:'#d8b25a',to:'#8a5f1c',lift:4,rough:.1});M.cut(c,[[[-R*.46,-R*3.2],[R*.46,-R*3.2],[R*.24,-R*.7],[-R*.24,-R*.7]]],{color:'#dfe7f1',to:'#5d6c88',lift:4,rough:.1,paint:q=>M.foil(q,-R*.5,-R*3.2,R,R*2.6,{a:.6,angle:8})});burHead(c,R)},{lift:28,tex:.12,...o});
 const usTip=(k,o={})=>{const P0=[[0,0],[0,-30],[-1,-62],[-4,-84],[-22,-106],[-60,-118],[-150,-126],[-260,-140],[-420,-170]].map(([x,y])=>[x*k,y*k]),P=sm(P0);return free([-440*k,-230*k,40*k,24*k],c=>{const W=t=>t<.16?13:t<.3?lerp(13,21,(t-.16)/.14):lerp(21,44,(t-.3)/.7),body=G.strip(P0,t=>W(t)*k);M.cut(c,body,{color:'#ffd873',to:'#a86a14',lift:8,rough:0,rim:1.6,paint:q=>{const n=P.length;q.lineCap='round';for(let i=1;i<n;i++){const t=i/n,w=W(t)*k;q.strokeStyle='rgba(110,58,4,.5)';q.lineWidth=w*.34;q.beginPath();q.moveTo(P[i-1][0]+w*.3,P[i-1][1]+w*.32);q.lineTo(P[i][0]+w*.3,P[i][1]+w*.32);q.stroke();q.strokeStyle='rgba(255,250,224,.9)';q.lineWidth=w*.2;q.beginPath();q.moveTo(P[i-1][0]-w*.2,P[i-1][1]-w*.24);q.lineTo(P[i][0]-w*.2,P[i][1]-w*.24);q.stroke()}
   const r=rng(5);for(let i=0;i<620*k;i++){const y=-r()*76*k+(r()-.5)*4*k,x=(r()-.5)*15*k,u=r();q.fillStyle=u>.62?'rgba(255,255,255,.92)':u>.3?'rgba(120,84,30,.6)':'rgba(214,226,240,.7)';q.beginPath();q.arc(x,y,.7+r()*1.5,0,7);q.fill()}}});
   M.cut(c,G.tf(G.rrect(-14,-30,28,60,6),{x:-262*k,y:-140*k,s:k,rot:9}),{color:'#fff0bd',to:'#b47a1e',lift:5,rough:.1});M.hole(c,G.ellipse(-6*k,-96*k,4.2*k),{color:'#4a2a06',depth:3,rough:0})},{lift:26,tex:.12,...o})};
 const num=(t,x,y,size,col,o={})=>S.text(t,{x,y,size,color:col,thick:9,lift:16,edge:o.edge,weight:800,tex:.3,...o});
 const GOLDN={edge:'#7a430a',to:'#eda52c'},SILV={edge:'#33446b',to:'#b6c4dd'};
 const pill=(t,x,y,gold,o={})=>S.tag(t,{size:40,color:gold?'gold':'#dfe7f2',ink:'#1b2745',x,y,lift:12,...o});
 const navyPill=(t,x,y,o={})=>S.tag(t,{size:36,color:'#0e1c44',ink:'enamel',x,y,lift:12,...o});
 const wall=(paint)=>S.paper(G.rect(-140,430,1360,1010),{color:'#25488f',to:'#0c1a3e',lift:26,thick:8,rim:0,rough:0,plies:0,paint:c=>{const g=c.createRadialGradient(540,900,60,540,900,760);g.addColorStop(0,'rgba(120,164,240,.26)');g.addColorStop(1,'rgba(4,9,30,.5)');c.fillStyle=g;c.fillRect(-140,430,1360,1010);paint&&paint(c)}});
 // inset navy field with gold trim
 const field=(c,x,y,w,h,r=26)=>{M.cut(c,G.rrect(x-7,y-7,w+14,h+14,r+6),{color:'#f0c863',to:'#a8701c',lift:9,rough:.2});M.hole(c,G.rrect(x,y,w,h,r),{color:'#122352',to:'#0a1536',depth:10,rough:.2})};
 // two halves of the stage behind clean straight edges with gold trim
 const edge=(x)=>S.paper(G.rect(x-6,430,12,1010),{color:'#f3cf74',to:'#a8701c',lift:12,thick:3,rough:0,plies:0,paint:c=>M.foil(c,x-6,430,12,1010,{a:.4,angle:80})});
 const irm=(o={})=>free([-60,-22,60,66],c=>M.cut(c,'M-45 -8 C-30 -13 28 -12 45 -7 L36 22 C30 50 -30 52 -37 24Z',{color:'#fffdf4',to:'#e0d2ae',lift:0,rough:.8,rim:1.4}),{lift:5,...o});
 // one whole operated upper incisor, root up, drawn once at 100 x H. kind old | new | bur | us; state true = bone healed, false = lesion still there, 2 = just operated; film = radiograph
 const rgbOf=q=>{const m=String(mix(q,q,0)).match(/[0-9a-f]{2}/gi),d=String(mix(q,q,0)).match(/\d+/g);return String(mix(q,q,0))[0]==='#'?m.slice(0,3).map(z=>parseInt(z,16)):d.slice(0,3).map(Number)},XRAY=q=>{const[a,b,e]=rgbOf(q),l=clamp((a*.3+b*.59+e*.11)/255);return l<.5?mix('#050b1c','#5f8fd0',l*2):mix('#5f8fd0','#f2f7ff',l*2-1)};
 // the kit's incisor, turned root up and its last 3 mm cut off
 const richTooth=(()=>{const n0=S.nodes.length,t=K.tooth(S,{kind:'incisor',x:0,y:0,s:1,cut:false}),cv=createCanvas(420,1340),c=cv.getContext('2d');c.translate(210,670);c.scale(2,-2);for(const k of['outer','dentin','pulp']){const p=t.parts[k];if(!p)continue;const q=p.bake?p.bake():null;if(q)c.drawImage(q.face,q.x,q.y,q.w,q.h)}S.nodes.length=n0;return cv})();
 const TOOTH=(kind,st,film,H=170)=>{const k=4,cv=createCanvas(100*k,H*k),c=cv.getContext('2d'),r=rng(7),sc=(H-34)/600,wd=1;c.imageSmoothingQuality='high';c.scale(k,k);const C=film?{b:'#4f7dc2',b2:'#1c3a70',l:'#060e22',l2:'#0d1d40',fr:'#dfeaff',f:'#ffffff'}:{b:'#dcb272',b2:'#94602e',l:'#c01f2e',l2:'#6a0f1d',fr:'#f8e7c2',f:'#fffef8'};
  c.beginPath();c.roundRect(3,3,94,H-6,film?5:12);c.fillStyle=C.fr;c.fill();c.beginPath();c.roundRect(7,7,86,H-14,film?3:9);c.save();c.clip();c.fillStyle=C.b;c.fillRect(0,0,100,H);
  // tooth space: crown edge at H-12, resected end at yc
  const yb=H-11,U=v=>yb-(318+v)*sc,yc=U(250),yg=U(-50),bev=kind==='old',yl=bev?yc+11:yc,yr=bev?yc-9:yc;
  const el=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
  c.globalAlpha=.75;for(let y=14;y<yg-4;y+=15)for(const x of[13,24,76,87])el(x+r()*5-2,y+r()*5-2,3.2+r()*1.4,3.6+r()*1.8,C.b2);if(st===true)for(const[x,y]of[[41,yc-19],[58,yc-20],[50,yc-12]])el(x,y,3.8,3,C.b2);c.globalAlpha=1;
  if(st!==true){el(50,yc+3,36,32,st?'#4c2026':C.l2);el(50,yc+3,30,26,st?'#9a543f':C.l)}
  if(!film){c.fillStyle='#d9737c';c.fillRect(0,yg-3,100,H);c.fillStyle='#f3aeab';c.fillRect(0,yg-3,100,5);c.fillStyle='#14265a';c.beginPath();c.moveTo(0,yg+17);c.quadraticCurveTo(14,yg+12,24,yg+1);c.lineTo(76,yg+1);c.quadraticCurveTo(86,yg+12,100,yg+17);c.lineTo(100,H);c.lineTo(0,H);c.closePath();c.fill()}else{c.fillStyle='#0c1c40';c.fillRect(0,yg+6,100,H)}
  const tw=420/2*sc*(H>200?1.12:1.3),th=670*sc,o=createCanvas(100*k,H*k),q=o.getContext('2d');q.imageSmoothingQuality='high';q.scale(k,k);q.beginPath();q.moveTo(0,yl+(yl-yr)*.9);q.lineTo(100,yr-(yl-yr)*.9);q.lineTo(100,H);q.lineTo(0,H);q.closePath();q.save();q.clip();const hh=1340/2*sc;q.drawImage(richTooth,50-tw/2,yb-(318+335)*sc,tw,hh);q.restore();
  if(film){const im=q.getImageData(0,0,o.width,o.height),D=im.data;for(let i=0;i<D.length;i+=4){const l=(D[i]*.3+D[i+1]*.59+D[i+2]*.11)/255,u=clamp((l-.35)/.6);D[i]=lerp(96,246,u);D[i+1]=lerp(140,251,u);D[i+2]=lerp(206,255,u)}q.putImageData(im,0,0)}
  else{q.globalCompositeOperation='source-atop';const g=q.createLinearGradient(30,0,72,0);g.addColorStop(0,'rgba(255,250,232,.8)');g.addColorStop(.6,'rgba(252,236,200,.62)');g.addColorStop(1,'rgba(226,190,130,.4)');q.fillStyle=g;q.fillRect(0,0,100,yg+1)}
  // the canal filling, seen in section down the whole root
  q.globalCompositeOperation='source-atop';q.fillStyle=film?'#7f9fd0':'#8a4a1c';q.fillRect(44.6,yc,10.8,yg-yc+H*.06);q.fillStyle=film?'#ffffff':'#f08a34';q.fillRect(46,yc,8,yg-yc+H*.055);
  c.shadowColor=film?'rgba(4,10,30,.9)':'rgba(60,26,8,.9)';c.shadowBlur=5*k/2;c.drawImage(o,0,0,100,H);c.drawImage(o,0,0,100,H);c.shadowColor='transparent';
  c.fillStyle=kind==='old'&&!film?'#66758e':C.f;if(kind==='old'||kind==='bur'){const d=bev?6.5:0;c.beginPath();c.moveTo(41,yc+1+d);c.lineTo(59,yc+1-d);c.quadraticCurveTo(61,yc+13,50,yc+14);c.quadraticCurveTo(40,yc+15,41,yc+1+d);c.fill()}else{c.fillStyle=film?'#7f9fd0':'#8a6a3c';c.fillRect(43.6,yc,12.8,H*.12+1.4);c.fillStyle=C.f;c.fillRect(45,yc,10,H*.12)}
  c.restore();
  // a crisp reduced copy for the small cells
  return cv},CELL=(k,st,f)=>{const a=TOOTH(k,st,f),b=createCanvas(150,255),c=b.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(a,0,0,150,255);return b},TALL=st=>TOOTH('new',st,false,230);
 // counted teeth. All arrive with the lesion, then exactly `heal` of n get their bone back
 const teeth=({x,y,cols,cw,ch=cw,n,heal,bad,good,t0,dt=.7,tH,dH=.8,m=.95})=>S.dyn((c,t)=>{for(let i=0;i<n;i++){const u=clamp((t-t0-i/n*dt)/.24);if(u<=0)continue;const h=i<heal?(t-tH-i/heal*dH)/.26:-1,s=(.4+.6*E.back(u))*(h>0&&h<1?1+.22*Math.sin(h*Math.PI):1),X=x+(i%cols+.5)*cw,Y=y+(Math.floor(i/cols)+.5)*ch,w=cw*m*s,H=ch*m*s;c.globalAlpha=clamp(u*2);c.drawImage(h>.45?good:bad,X-w/2,Y-H/2,w,H)}c.globalAlpha=1},{});
 const rise=(g,t,d=.5)=>{g.show(t).set(-1,{y:900}).to(t,{y:0},d,'out');S.sfx(t,'slide',.7);return g};
 const pop=(n,t,sf='tap')=>{n.from(t,{s:0,a:0},.32,'back');S.sfx(t+.05,sf,.5);return n},land=(n,t)=>{n.from(t-.08,{s:1.6,y:'-=60',a:0},.24,'in');S.sfx(t+.14,'thud',.8);return n};
 const tn=noise1(71),tn2=noise1(12);

 // ================================================================== shot 1: two operated upper incisors, two different patients. Old way | microsurgery
 const t1=S.at('b1','never'),tH=S.at('b1','head'),t94=S.at('b1','94%'),b2=B.b2.t0,b3=B.b3.t0,b4=B.b4.t0,b6=B.b6.t0;
 const pair=(ord,fillL,o={})=>{const g=S.group({order:ord}),bg=wall(),L=S.group({}),R=S.group({}),w=(x0,x1)=>quad(x0,440,x1,1430);g.add(bg,L,R);
  const back=(x)=>S.paper(G.rect(x,440,540,990),{color:'#1a2f66',to:'#0b1636',lift:20,thick:6,rough:0,plies:0,rim:0});L.add(back(0));R.add(back(540));
  const X1=250,X2=830,Y1=o.y||950,k1=.94;siteAt(L,{x0:X1,y0:Y1,k:k1,o:0,b:0,R:()=>540,seed:5,win:w(-60,540)});siteAt(R,{x0:X2,y0:Y1,k:k1,d:-1,o:1,b:1,R:()=>540,seed:9,win:w(540,1140)});
  L.add(edge(537));R.add(edge(543));const a=fillL(),b=creamPlug();a.set(-1,{x:X1,y:Y1+cutAt(0,0)*k1,rot:cutRot(0),s:k1});b.set(-1,{x:X2,y:Y1+cutAt(1,0)*k1,s:k1});const ph=free([-24,-8,24,126],c=>M.hole(c,'M-17 -6 L17 -6 L16.5 104 Q15 117 0 119 Q-15 117 -16.5 104Z',{color:'#6d3c1a',to:'#2c140a',depth:7,rough:.2}),{shadow:0,lift:0});ph.set(-1,{x:X2,y:Y1+cutAt(1,0)*k1+2,s:k1});R.add(ph);L.add(a);R.add(b);
  const p1=pill('old way',X1,1240,false,{size:42}),p2=pill('microsurgery',X2-38,1240,true,{size:42});L.add(p1);R.add(p2);return{g,L,R,a,b,X1,X2,Y1,k1,bg}};
 const s1=pair(20,amalgam);
 {const{L,R,a,b,X1,X2,Y1,k1}=s1,yA=Y1+cutAt(0,0)*k1,yB=Y1+cutAt(1,0)*k1;
  // the last touch of each instrument, then each filling goes in
  const bu=burN(40,560,{}),us=usTip(1.05,{});us.set(-1,{sx:-1});const ug=S.group({});ug.add(us);L.add(bu);R.add(ug);
  bu.set(-1,{x:X1-26,y:yA-34,rot:-38}).to(.1,{x:'+=6',y:'+=5'},.25,'sine').to(.38,{x:'-=6',y:'-=5'},.25,'sine').to(.72,{x:'-=420',y:'-=560'},.5,'in').hide(1.3);S.sfx(.75,'whoosh',.4);
  ug.set(-1,{x:X2,y:yB+70});for(let i=0;i<12;i++)ug.to(.05+i*.055,{x:X2+(i&1?-2.4:2.4)},.05,'sine');ug.to(.78,{y:yB-40},.22,'out').to(.98,{x:'+=560',y:'-=120'},.42,'in').hide(1.5);
  a.k.y=[{t:-1e9,d:0,a:yA-170,b:yA-170,e:E.lin}];a.from(.92,{a:0,s:.6},.2,'out').to(1.08,{y:yA},.3,'in').to(1.38,{s:k1*1.08},.08,'out').to(1.46,{s:k1},.25,'spring');S.sfx(1.36,'tap',.6);
  b.k.y=[{t:-1e9,d:0,a:yB-150,b:yB-150,e:E.lin}];b.from(t94-.42,{a:0,s:.6},.2,'out').to(t94-.24,{y:yB},.36,'in').to(t94+.12,{s:k1*1.08},.08,'out').to(t94+.2,{s:k1},.25,'spring');S.sfx(t94+.1,'tap',.8)}
 const gl1=S.glow({x:s1.X2,y:880,r:380,color:'#ffd98a',a:0});gl1.to(t94,{a:.5},.4,'soft').to(t1,{a:.2},.5);s1.R.add(gl1);
 s1.L.to(t1-.04,{x:-34},.4,'back').to(tH,{x:-46},.5,'soft');s1.R.to(t1-.04,{x:34},.4,'back').to(tH,{x:46},.5,'soft');S.sfx(t1,'thud',.7);
 const dif=navyPill('different studies',540,1086,{size:42});s1.g.add(dif);pop(dif,tH-.08);
 S.cam.to(.2,{s:1.03},t1-.3,'sine').to(b2-.2,{s:1},.6);
 s1.g.hide(b2+.4);S.coverAt=tH+.62;

 // two bands, one above the other: the counted teeth on the left, whose they are and the result on the right
 const bands=(ord,t,o)=>{const g=S.group({order:ord}),y0=o.top,h=o.h,y1=y0+h+20;g.add(wall(c=>{field(c,30,y0,722,h,18);field(c,30,y1,722,h,18)}));rise(g,t);return{g,r:[o.a,o.b].map((q,i)=>{const y=i?y1:y0,cw=704/q.cols,ch=(h-14)/q.rows;const T=teeth({...q,x:39,y:y+7,cw,ch,m:.96});g.add(T);const p=pill(q.name,912,y+h*.24,!!i,{size:38}),N=num(q.val,912,y+h*.24+58+(q.size||124)*.74,q.size||124,i?'#ffd566':'#eef3fb',i?GOLDN:SILV);g.add(p,N);land(N,q.tN);return{T,p,N}})}};

 // ================================================================== shot 2: 59 and 94 of every 100 teeth
 const oB=CELL('old',false),oG=CELL('old',true),nB=CELL('new',false),nG=CELL('new',true),tTr=S.at('b2','traditional'),t59=S.at('b2','59%'),tMi=S.at('b2','microsurgery'),tN2=S.at('b2','94%');
 const key=(g,x,y,bad,good,t,la='lesion',lb='healed')=>{const d=S.dyn((c,q)=>{const a=clamp((q-t)/.3);if(a<=0)return;c.globalAlpha=a;c.font=font(34,700);c.fillStyle=PAL.enamel;c.textBaseline='middle';const w1=c.measureText(lb).width,w2=c.measureText(la).width,W=46+w1+44+46+w2;let X=x-W/2;c.drawImage(good,X+7,y-24,28,48);c.fillText(lb,X+48,y+2);X+=46+w1+44;c.drawImage(bad,X+7,y-24,28,48);c.fillText(la,X+48,y+2);c.globalAlpha=1;c.textBaseline='alphabetic'},{});g.add(d);return d};
 const duo=(ord,t,o)=>{const g=S.group({order:ord}),bw=wall(c=>{field(c,34,o.top,490,o.h);field(c,556,o.top,490,o.h)});g.add(bw);rise(g,t);const mk=(q,x,gold)=>{const T=teeth({...q,x:x-q.cols*q.cw/2,y:q.y});g.add(T);const p=pill(q.name,x,o.top+(o.py??0),gold,{size:38});g.add(p);const N=num(q.val,x,o.ny,o.size||138,gold?'#ffd566':'#eef3fb',gold?GOLDN:SILV);g.add(N);land(N,q.tN);return{T,p,N}};return{g,a:mk(o.a,279,false),b:mk(o.b,801,true)}};
 const s2=bands(21,b2-.12,{top:596,h:322,a:{name:'old way',val:'59%',n:100,heal:59,cols:20,rows:5,bad:oB,good:oG,t0:b2+.15,dt:1.1,tH:t59-.55,dH:.75,tN:t59},b:{name:'microsurgery',val:'94%',n:100,heal:94,cols:20,rows:5,bad:nB,good:nG,t0:S.at('b2','meta-analysis'),dt:1.1,tH:tMi-.05,dH:1.15,tN:tN2}});
 key(s2.g,391,1298,oB,oG,tTr);S.sfx(t59-.5,'slide',.5);S.sfx(tMi,'slide',.5);
 const per=navyPill('per 100 teeth',912,1290,{size:32});s2.g.add(per);pop(per,tTr);s2.g.hide(b3+.45);

 // ================================================================== shot 3: 12 studies of the old operation, 9 of microsurgery, none with both
 const tSep=S.at('b3','separate'),tSt=S.at('b3','stacks'),tNo=S.at('b3','none'),tBo=S.at('b3','both');
 const g3=S.group({order:22});g3.add(wall());rise(g3,b3-.12,.45);
 // a study tile: a row of the operation it tested
 const tile3=(x,y,w,h,img)=>S.paper(G.rrect(x-w/2,y-h/2,w,h,14),{color:'#f0c863',to:'#a8701c',lift:14,thick:5,rough:0,plies:0,res:2,paint:c=>{c.drawImage(img,x-w/2,y-h/2,w,h)}});
 const half3=(img,X,cols,n,t0,d)=>{const h=S.group({});for(let i=0;i<n;i++){const p=tile3(X+(i%cols-(cols-1)/2)*106,738+Math.floor(i/cols)*172,102,166,img);p.from(t0+i*.045,{s:.3,a:0},.28,'back');if(i%3===0)S.sfx(t0+i*.045,'tap',.35);h.add(p)}h.set(-1,{x:-d*46}).to(tSep-.05,{x:0},.55,'back');g3.add(h);return h};
 half3(TOOTH('old',2,false,166),252,4,12,b3+.16,-1);half3(TOOTH('new',2,false,166),865,3,9,b3+.42,1);
 const n12=num('12',152,1262,138,'#eef3fb',SILV),n9=num('9',722,1262,138,'#ffd566',GOLDN),lb3=(a,b,x)=>S.dyn(c=>{c.textAlign='left';c.fillStyle=PAL.enamel;c.font=font(40,700);c.fillText(a,x,1252);c.fillText(b,x,1296);c.textAlign='left'},{});
 land(n12,tSt);land(n9,tSt+.24);const l12=lb3('old-way','studies',238),l9=lb3('microsurgery','studies',786);l12.show(tSt+.1);l9.show(tSt+.34);g3.add(l12,l9,n12,n9);
 // the study that would settle it: both operations in one tile. Its places stay empty
 const emp=S.dyn((c,t)=>{const u=E.out(clamp((t-tNo+.1)/.35));if(u<=0)return;c.globalAlpha=u;c.setLineDash([12,9]);c.lineWidth=4;c.strokeStyle='#ffd566';c.beginPath();c.roundRect(-78,-128,156,256,16);c.stroke();c.lineWidth=3.4;c.strokeStyle='#eef3fb';const f=(y,b)=>{c.beginPath();c.moveTo(-26,y+(b?14:-10));c.lineTo(26,y+(b?-24:-10));c.lineTo(34,y+46);c.lineTo(-34,y+46);c.closePath();c.stroke()};f(-64,true);f(62,false);c.setLineDash([]);c.globalAlpha=1},{});emp.set(-1,{x:578,y:800,s:.86});g3.add(emp);
 const n0=num('0',578,1068,150,'#ffd566',GOLDN);land(n0,tNo+.1);const lb0=S.text('tested both',{x:578,y:1146,size:30,color:'enamel',thick:2,lift:5});pop(lb0,tBo-.1);emp.to(tBo,{s:1.07},.12,'out').to(tBo+.12,{s:1},.4,'spring');g3.add(n0,lb0);g3.hide(b4+.4);

 // ================================================================== shot 4: one root end, converted step by step, then through the microscope
 const tW=S.at('b4','smaller'),tBv=S.at('b4','shallower'),tU=S.at('b4','ultrasonic'),tHi=S.at('b4','high'),tAm=S.at('b4','no'),b5=B.b5.t0,X4=600,Y4=1062,K4=1.42;
 const param=(fn,mk,steps=12)=>{const n=mk(0),c={};n.bakeAt=m=>{const i=Math.round(clamp(m)*steps);if(!c[i]){if(i){const q=mk(i/steps);S.nodes.pop();c[i]=q.bake()}else c[0]=n.bake()}return c[i]};return n};
 const A4=anat(700),W4=quad(-22,446,1102,1440),f4=s=>clipTo(G.tf(s,{x:X4,y:Y4,s:K4}),W4),p4=fn=>c=>{c.save();c.translate(X4,Y4);c.scale(K4,K4);fn(c);c.restore()},R4=()=>(1120-X4)/K4,T4=m=>WARM;
 const g4=S.group({px:540,py:940,order:23});g4.show(b4-.3);
 const card=S.paper(G.rect(-40,428,1160,1030),{color:'#fbf7ec',to:'#d9cfb8',lift:30,thick:8,rough:.8,plies:0,paint:c=>{M.hole(c,G.rect(-22,446,1124,994),{color:'#1c2b4c',to:'#0b1228',depth:12,rough:.4,paint:q=>{const g=q.createRadialGradient(150,820,20,150,820,560);g.addColorStop(0,'rgba(96,128,190,.5)');g.addColorStop(1,'rgba(8,14,34,0)');q.fillStyle=g;q.fillRect(-40,428,1160,1030)}})}});
 // cheek and lifted flap at the left, behind everything that matters
 const flap4=S.paper(clipTo([sm([[-60,440],[60,440],[128,520],[156,640],[150,770],[122,900],[132,1040],[176,1180],[196,1310],[190,1450],[-60,1450]]).concat([[-60,1450]])],W4),{color:'#c4707f',to:'#6a2c44',lift:16,thick:9,rough:2,plies:0,paint:c=>{const e=sm([[60,440],[128,520],[156,640],[150,770],[122,900],[132,1040],[176,1180],[196,1310],[190,1450]]);band(c,e,34,['#f0b3b2','#d98892','#e9a3a4'],{lift:6});const r=rng(6);for(let i=0;i<240;i++){c.fillStyle=i&1?'rgba(110,24,44,.24)':'rgba(255,220,216,.3)';c.beginPath();c.ellipse(-20+r()*190,450+r()*990,2.4,1.7,0,0,7);c.fill()}}});
 g4.add(card,flap4);
 const floor4=param(0,m=>S.paper(f4(A4.cavity(m).concat([[[-hw(A4.sill(m))-GAP-6,A4.sill(m)],[hw(160)+GAP+6,60],[hw(700)+GAP+6,700],[-hw(700)-GAP-6,700]]])),{color:'#4a2620',to:'#241019',lift:16,thick:5,rim:0,rough:0,plies:0,paint:p4(A4.cavityPaint(m,T4(m),0))}));
 const bone4=param(0,m=>S.paper(f4(A4.boneS(m,R4)),{color:T4(m)('#efd39c'),to:T4(m)('#cfa462'),lift:22,thick:8,rough:1.6,plies:0,seed:88,paint:p4(A4.bonePaint(m,R4,T4(m),0,23))}));
 const root4=param(0,m=>S.paper(f4(A4.rootS(m)),{color:T4(m)('dentin'),lift:18,thick:7,rough:.8,plies:0,seed:89,paint:p4(A4.rootPaint(m,T4(m)))}));
 g4.add(floor4,bone4,root4);
 const amB=amalgam({res:1.6});amB.set(-1,{x:X4,y:Y4+cutAt(0,0)*K4,rot:cutRot(0),s:K4});g4.add(amB);
 for(const n of[floor4,bone4]){n.set(-1,{m:0}).to(tW+.12,{m:1},.62,'io')}root4.set(-1,{m:0}).to(tBv,{m:1},.6,'io');
 amB.to(tBv+.05,{x:'-=250',y:'-=150',rot:-70},.42,'in').to(tBv+.42,{a:0},.12).hide(tBv+.6);S.sfx(tW+.1,'slide',.9);S.sfx(tW+.7,'thud',.5);S.sfx(tBv,'snip',.8);S.sfx(tBv+.55,'tap',.6);
 // round bur, out; bent ultrasonic tip, in. Both work at 0,0
 const bur4=burN(48,560,{z:40});bur4.set(-1,{x:X4-30,y:Y4-62,rot:-42});g4.add(bur4);bur4.from(b4+.12,{x:'-=330',y:'-=360'},.5,'soft');bur4.to(b4+.7,{x:'+=7',y:'+=7'},.5,'sine').to(b4+1.3,{x:'-=9',y:'-=9'},.7,'sine').to(tU-.14,{x:'-=520',y:'-=560',rot:'-=8'},.36,'in').hide(tU+.24);S.sfx(tU-.14,'whoosh',.5);
 const us4=usTip(1.62,{z:40});us4.set(-1,{x:X4,y:Y4+150,rot:0});g4.add(us4);us4.k.y=[{t:-1e9,d:0,a:Y4-190,b:Y4-190,e:E.lin}];us4.from(tU+.02,{x:'-=620',rot:-10},.36,'soft').to(tU+.36,{y:Y4+20},.14,'in').to(tU+.5,{y:Y4+150},.8,'io');S.sfx(tU+.38,'tick',.8);
 for(let i=0;i<16;i++){const t=tU+.46+i*.055;us4.to(t,{x:X4+(i&1?-3.2:3.2)},.05,'sine')}
 const buzz=S.dyn((c,t)=>{const u=t-(tU+.44);if(u<0)return;c.lineCap='round';for(let i=0;i<3;i++){const q=(u*2.6+i/3)%1;c.strokeStyle=`rgba(255,232,160,${(1-q)*.8})`;c.lineWidth=4;for(const d of[-1,1]){c.beginPath();c.arc(0,-40,34+q*52,d>0?-.6:Math.PI-.6,d>0?.6:Math.PI+.6);c.stroke()}}},{z:41}).set(-1,{x:X4,y:Y4+20});g4.add(buzz);
 const tSv=S.at('b4','several'),tOc=S.at('b4','once'),w4=([x,y])=>[X4+x*K4,Y4+y*K4],amY=Y4+cutAt(0,0)*K4;
 const even=(p,n=90)=>{const d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const L=d[d.length-1];let k=1;return[...Array(n+1)].map((_,i)=>{const q=L*i/n;while(k<d.length-1&&d[k]<q)k++;const u=(q-d[k-1])/((d[k]-d[k-1])||1);return[lerp(p[k-1][0],p[k][0],u),lerp(p[k-1][1],p[k][1],u)]})};
 const amL=G.tf(G.svg('M-45 -8 C-30 -13 28 -12 45 -7 L36 22 C30 50 -30 52 -37 24Z'),{x:X4,y:amY,rot:cutRot(0),s:K4*1.07})[0];
 const thr=[sm(A4.crypt(0).map(w4)),[w4([-hw(cutL(0))-8,cutL(0)-4]),w4([hw(cutR(0))+8,cutR(0)-14])],[...Array(61)].map((_,i)=>[X4-30+54*Math.cos(i/60*TAU-1.4),Y4-62+54*Math.sin(i/60*TAU-1.4)]),amL.concat([amL[0]])].map(p=>even(p));
 const wire=I=>S.dyn((c,t)=>{const f=1-clamp((t-(tW-.02))/.22);if(t<tSv-.1||f<=0)return;c.lineCap=c.lineJoin='round';for(const i of I){const p=thr[i],t0=tSv-.05+i*.24,u=E.out(clamp((t-t0)/.42));if(u<=0)continue;const n=Math.max(2,Math.round(u*(p.length-1))+1),al=Math.max(1-.72*clamp((t-t0-.42)/.2),clamp((t-tOc+.05)/.1)),go=()=>{c.beginPath();for(let j=0;j<n;j++)j?c.lineTo(p[j][0],p[j][1]):c.moveTo(p[j][0],p[j][1]);c.stroke()};c.save();c.globalAlpha*=f*al;c.shadowColor='rgba(4,8,24,.75)';c.shadowBlur=9;c.shadowOffsetX=3;c.shadowOffsetY=6;c.strokeStyle='#e9a92c';c.lineWidth=8;go();c.shadowColor='rgba(255,206,96,.9)';c.shadowBlur=20;c.shadowOffsetX=c.shadowOffsetY=0;c.strokeStyle='#ffd76a';c.lineWidth=5.4;go();c.shadowColor='transparent';c.strokeStyle='#fffbe6';c.lineWidth=2;go();c.restore()}},{});
 const wBack=wire([0,1]),wFront=wire([2,3]);const prep4=free([-24,-8,24,126],c=>M.hole(c,'M-17 -6 L17 -6 L16.5 104 Q15 117 0 119 Q-15 117 -16.5 104Z',{color:'#6d3c1a',to:'#2c140a',depth:7,rough:.2}),{shadow:0,lift:0,res:1.6});prep4.set(-1,{x:X4,y:Y4+2,s:K4}).show(tU+.4).from(tU+.4,{sy:.15},.9,'out');prep4.py=-6;g4.add(wBack);g4.add(prep4,amB,bur4,us4,buzz,wFront);for(let i=0;i<4;i++)S.sfx(tSv+i*.24,'tick',.5);S.sfx(tOc,'tap',.6);
 g4.set(-1,{y:960}).to(b4-.3,{y:0},.5,'out').to(b4+.4,{s:1.045},b5-b4,'sine');S.sfx(b4-.3,'whoosh',.8);
 // through the microscope: the same root end, much larger in a round field
 const g4m=S.group({order:23.5});{const K=2.75,CX=540,CY=962,R0=358,Yc=930,cir=[...Array(72)].map((_,i)=>[CX+R0*Math.cos(i/72*TAU),CY+R0*Math.sin(i/72*TAU)]);
  siteTall(g4m,{x0:CX+20,y0:Yc,k:K,o:1,b:1,R:()=>1200,seed:23,win:cir});
  const pr=free([-24,-8,24,126],c=>M.hole(c,'M-17 -6 L17 -6 L16.5 104 Q15 117 0 119 Q-15 117 -16.5 104Z',{color:'#6d3c1a',to:'#2c140a',depth:7,rough:.2}),{shadow:0,lift:0,res:3});pr.set(-1,{x:CX+20,y:Yc+3,s:K});
  const am=amalgam({res:2.6}),cp=creamPlug({res:3});cp.set(-1,{x:CX+20,y:Yc,s:K});am.set(-1,{x:CX-150,y:Yc-150,s:2.1,rot:-14});
  const X=S.dyn((c,t)=>{const u=clamp((t-tAm-.2)/.18);if(u<=0)return;c.strokeStyle='#d8232f';c.lineWidth=20;c.lineCap='round';c.shadowColor='rgba(3,8,28,.6)';c.shadowBlur=10;c.shadowOffsetY=5;c.beginPath();c.moveTo(-62,-62);c.lineTo(-62+124*u,-62+124*u);c.stroke();if(u>=.5){const v=(u-.5)*2;c.beginPath();c.moveTo(62,-62);c.lineTo(62-124*v,-62+124*v);c.stroke()}c.shadowColor='transparent'},{});X.set(-1,{x:CX-150,y:Yc-106});
  g4m.add(pr);g4m.add(cp);
  const ring=S.paper(G.add(G.rect(-140,430,1360,1010),[cir]),{color:'#16264f',to:'#070d20',lift:30,thick:16,rough:0,plies:0,paint:c=>{for(const[w,q]of[[22,'#f0c863'],[10,'#8a5a16'],[4,'#ffe7a8']]){c.strokeStyle=q;c.lineWidth=w*2;c.beginPath();c.arc(CX,CY,R0,0,7);c.stroke()}}});g4m.add(ring,am,X);
  g4m.show(tHi-.1).set(-1,{px:540,py:960}).from(tHi-.1,{a:0,s:1.35},.3,'out').to(tHi+.25,{s:1.05},tAm-tHi,'sine');S.sfx(tHi-.05,'slide',.8);
  am.show(tAm-.12).from(tAm-.12,{x:'-=420',rot:-90},.3,'soft');X.show(tAm);S.sfx(tAm+.2,'snip',.7);cp.k.y=[{t:-1e9,d:0,a:Yc-330,b:Yc-330,e:E.lin}];cp.from(tAm+.1,{a:0},.2,'out').to(tAm+.32,{y:Yc},.4,'in');S.sfx(tAm+.7,'thud',.8);am.to(b5-.32,{x:'-=560',rot:-120},.3,'in');X.hide(b5-.3);g4m.hide(b5+.42)}
 g4.hide(tHi+.4);

 // ================================================================== shot 5: the parts that changed, side by side, all lit the same
 const g5=S.group({order:24});g5.add(wall());rise(g5,b5-.14,.48);
 const tWh=S.at('b5','which'),tDid=S.at('b5','did'),tWk=S.at('b5','work'),TW5=318,TH5=322,cx5=i=>38+TW5/2+(i%3)*(TW5+25),cy5=i=>632+TH5/2+Math.floor(i/3)*(TH5+22);
 ['window','bevel','tip','microscope','filling'].forEach((nm,i)=>{const X=cx5(i),Y=cy5(i),h=S.group({px:X,py:Y}),win=quad(X-TW5/2+8,Y-TH5/2+8,X+TW5/2-8,Y+TH5/2-8);
  h.add(S.paper(G.rrect(X-TW5/2,Y-TH5/2,TW5,TH5,16),{color:'#f0c863',to:'#a8701c',lift:18,thick:7,rough:0,plies:0,paint:c=>M.hole(c,quad(X-TW5/2+7,Y-TH5/2+7,X+TW5/2-7,Y+TH5/2-7).length&&[win],{color:'#1a2f66',to:'#0b1636',depth:6,rough:0})}));
  const P=[[X+20,Y+38,.52],[X,Y+10,.98],[X+10,Y+30,.82],0,[X,Y-46,1.12]][i];
  if(P){siteAt(h,{x0:P[0],y0:P[1],k:P[2],o:1,b:1,R:()=>X+TW5/2,seed:9+i,win});
   if(i===4){const q=creamPlug({res:2});q.set(-1,{x:P[0],y:P[1],s:P[2]});h.add(q)}
   if(i===2){const pp=free([-24,-8,24,126],c=>M.hole(c,'M-17 -6 L17 -6 L16.5 104 Q15 117 0 119 Q-15 117 -16.5 104Z',{color:'#6d3c1a',to:'#2c140a',depth:7,rough:.2}),{shadow:0,lift:0});pp.set(-1,{x:P[0],y:P[1],s:P[2]});const u=free([-158,-150,60,90],c=>{const g=[[0,60],[0,20],[-1,-20],[-6,-48],[-26,-70],[-70,-82],[-166,-92]],q=G.strip(g,t=>lerp(11,26,t));M.cut(c,clipTo(q,quad(-158,-150,60,90)),{color:'#ffd873',to:'#a86a14',lift:8,rough:0,rim:1.4})},{lift:12});u.set(-1,{x:P[0],y:P[1]});for(let k=0;k<30;k++)u.to(b5+.3+k*.07,{x:P[0]+(k&1?2:-2)},.06,'sine');h.add(pp,u)}}
  else{const m=K.microscope(S,{x:X-16,y:Y+18,s:.33,beam:true});h.add(m)}
  // what exactly changed in this tile, traced in gold
  if(i<2)h.add(S.dyn(c=>{c.strokeStyle='#ffd23f';c.lineWidth=7;c.lineCap='round';c.shadowColor='rgba(3,8,28,.8)';c.shadowBlur=8;c.beginPath();if(i===0){const k=P[2];crOpen(k).forEach(([x,y],j)=>j?c.lineTo(P[0]+x,P[1]+y):c.moveTo(P[0]+x,P[1]+y))}else{c.moveTo(P[0]-98,P[1]+2);c.lineTo(P[0]+98,P[1]-8)}c.stroke();c.shadowColor='transparent'},{}));
  h.add(S.tag(nm,{size:36,color:'#dfe7f2',ink:'#1b2745',x:X,y:Y+TH5/2-38,lift:10}));
  const lit=S.dyn((c,t)=>{const a=(tDid-tWh)/5,u=clamp((t-tWh-i*a+.06)/.08)*(1-clamp((t-tWh-(i+1)*a+.02)/.1)),v=clamp((t-tDid)/.2),q=Math.max(u,v);if(q<=0)return;c.globalAlpha=q;c.strokeStyle='#fff3c0';c.lineWidth=11;c.shadowColor='#ffd566';c.shadowBlur=26;c.beginPath();c.roundRect(X-TW5/2+3,Y-TH5/2+3,TW5-6,TH5-6,14);c.stroke();c.shadowColor='transparent';c.globalAlpha=1},{});h.add(lit);g5.add(h);
  h.from(b5+.02+i*.05,{s:.8,a:0},.35,'back');h.to(tDid,{s:1.02},.12,'out').to(tDid+.12,{s:1},.35,'spring');S.sfx(tWh+i*.1,'tick',.4)});
 function crOpen(k){return anatC(1).map(([x,y])=>[x*k,y*k])}function anatC(o){return anat().crypt(o)}
 {const X=cx5(5),Y=cy5(5),q=num('?',X,Y+56,250,'#ffd566',GOLDN);g5.add(q);q.from(tWh-.05,{s:0,a:0},.4,'back').to(tWk,{s:1.14},.14,'out').to(tWk+.14,{s:1},.5,'spring');S.sfx(tWk,'thud',.6)}
 g5.hide(b6+.42);

 // ================================================================== shot 6: one clinic's 88 teeth on film. 43 old way, 45 microsurgery, the same cement in both
 const fo=CELL('old',false,true),foG=CELL('old',true,true),fn=CELL('new',false,true),fnG=CELL('new',true,true),b7=B.b7.t0,tCl=S.at('b6','clinic')-.2,tSa=S.at('b6','same'),tFi=S.at('b6','filling'),tFa=S.at('b6','far'),tHe=S.at('b6','healed'),tMs=S.at('b6','microsurgery');
 const s6=bands(25,b6-.14,{top:642,h:300,a:{name:'old way',val:'44%',n:43,heal:19,cols:15,rows:3,bad:fo,good:foG,t0:b6+.2,dt:1.1,tH:tFa,dH:.7,tN:tHe-.05},b:{name:'microsurgery',val:'91%',n:45,heal:41,cols:15,rows:3,bad:fn,good:fnG,t0:b6+.45,dt:1.1,tH:tFa+.1,dH:1.1,tN:tMs}});
 key(s6.g,391,1302,fo,foG,b6+1,'not healed','healed');const p88=navyPill('88 teeth, one clinic',880,1296,{size:32});s6.g.add(p88);pop(p88,S.at('b6','chart'));s6.g.hide(b7+.42);
 const s6c=pair(26,irm,{y:960});rise(s6c.g,tCl-.12,.42);s6c.g.to(tFa-.32,{y:940},.36,'in').hide(tFa+.1);S.sfx(tFa-.3,'whoosh',.5);
 {const{a,b,Y1,k1}=s6c;for(const[n,o]of[[a,0],[b,1]]){const y=Y1+cutAt(o,0)*k1;n.k.y=[{t:-1e9,d:0,a:y-160,b:y-160,e:E.lin}];n.from(tSa-.2,{a:0,s:.6},.2,'out').to(tSa-.02,{y},.32,'in').to(tSa+.3,{s:k1*1.1},.08,'out').to(tSa+.38,{s:k1},.28,'spring')}S.sfx(tSa+.28,'thud',.9);
  const q=navyPill('IRM in both',540,1100,{size:42});s6c.g.add(q);pop(q,tFi-.02)}

 // ================================================================== shot 7: two identical root ends, two different tips, between the two counts of the 290 patients of the trial
 const b8=B.b8.t0,tBu=S.at('b7','bur'),tUs=S.at('b7','ultrasonic'),tGp=S.at('b7','gap'),tJm=S.at('b7','just'),tOn=S.at('b7','only'),K7=1.72,XA=262,XB=818,YC=1050;
 const g7=S.group({order:27});
 const wall7=S.paper(G.rect(-140,430,1360,1010),{color:'#1c3a7a',to:'#0b1838',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{
  // the bone hole each root end sits in
  for(const x of[XA,XB]){M.cut(c,G.rect(x-250,560,500,900),{color:'#efd39c',to:'#cfa462',lift:10,rough:.6,paint:q=>M.trabecle(q,G.rect(x-250,560,500,900),{seed:x,pitch:62,open:.92,strut:.22,mid:'#b98448',mid2:'#94652f',deep:'#54301a',keep:([a,b])=>Math.abs(a-x)<216&&b>650})});
   ['#fdf0cf','#c78a58','#a8613f','#8c4b3a','#713330','#5b282a','#431b22','#2f1219'].forEach((q,i)=>M.hole(c,G.tf(G.rrect(-190,-250,380,560,150),{x,y:930,s:1-i*.095}),{color:q,to:mix(q,'ink',.25),depth:9,rough:1}));}
  M.cut(c,G.rect(533,430,14,1010),{color:'#f3cf74',to:'#a8701c',lift:8,rough:.2,paint:q=>M.foil(q,533,430,14,1010,{a:.4,angle:80})})}});g7.add(wall7);
 const BL=1.05747,A7=anat(640),root7=x=>{const n=S.paper(G.tf(A7.rootS(BL),{x,y:0,s:K7}),{px:x,py:0,color:'dentin',lift:30,thick:10,rough:.7,plies:0,seed:71,res:1,paint:c=>{c.save();c.translate(x,0);c.scale(K7,K7);A7.rootPaint(BL,WARM)(c);c.restore()}});n.set(-1,{y:YC});return n};
 const rA=root7(XA),rB=root7(XB);g7.add(rB,rA);
 const tCh=S.at('b7','changed');
 // what each tip leaves behind: a wide round pit, a slim straight one
 const pitA=free([-100,-14,100,140],c=>{M.hole(c,'M-74 -10 L74 -10 C82 40 66 96 0 100 C-66 96 -82 40 -74 -10Z',{color:'#9c6430',to:'#3c1c0c',depth:20,rough:1.2,lip:'rgba(255,248,224,.9)',paint:q=>{for(let i=0;i<5;i++)M.lines(q,[sm([[-70+i*7,14+i*17],[0,40+i*17],[70-i*7,14+i*17]])],{color:'#ffd9a0',w:2,a:.3})}})},{shadow:0,lift:0}),pitB=free([-50,-14,50,190],c=>{M.hole(c,'M-26 -8 L26 -8 L24 156 Q20 172 0 174 Q-20 172 -24 156Z',{color:'#8a5528',to:'#2e150a',depth:14,rough:.4,lip:'rgba(255,248,224,.9)'})},{shadow:0,lift:0});
 pitA.set(-1,{x:XA,y:YC+2,a:0}).to(tBu+.45,{a:1},.2);pitB.set(-1,{x:XB,y:YC+2,a:0}).to(tUs+.45,{a:1},.2);g7.add(pitA,pitB);
 // the bur turns: its flutes are drawn live
 const BR=64,burS=free([-90,-760,90,10],c=>{steelTube(c,[[0,-760],[0,-BR*3.3]],BR*.98);M.cut(c,G.rrect(-BR*.66,-BR*4.1,BR*1.32,BR*.5,8),{color:'#d8b25a',to:'#8a5f1c',lift:6,rough:.1,paint:q=>M.foil(q,-BR,-BR*4.2,BR*2,BR,{a:.6,angle:6})});M.cut(c,[[[-BR*.49,-BR*3.4],[BR*.49,-BR*3.4],[BR*.27,-BR*.7],[-BR*.27,-BR*.7]]],{color:'#eef3f9',to:'#5d6c88',lift:6,rough:.1,paint:q=>{const g=q.createLinearGradient(-BR*.5,0,BR*.5,0);g.addColorStop(0,'rgba(20,30,56,.45)');g.addColorStop(.3,'rgba(255,255,255,.75)');g.addColorStop(.6,'rgba(60,76,108,.15)');g.addColorStop(1,'rgba(14,20,44,.6)');q.fillStyle=g;q.fillRect(-BR,-BR*3.4,2*BR,BR*3)}})},{tex:.12,lift:30});
 const burH=S.dyn((c,t)=>{const R=BR,sp=(clamp(t-tBu,0,9))*1.9,g=c.createRadialGradient(-R*.35,-R*.4,R*.06,0,0,R*1.04);g.addColorStop(0,'#ffffff');g.addColorStop(.28,'#d3dde9');g.addColorStop(.68,'#7787a2');g.addColorStop(1,'#222c46');c.save();c.shadowColor='rgba(3,8,28,.6)';c.shadowBlur=22;c.shadowOffsetX=8;c.shadowOffsetY=14;c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.restore();c.save();c.beginPath();c.arc(0,0,R-1,0,7);c.clip();c.lineCap='round';for(let i=0;i<8;i++){const l0=(i/8+sp*.5)*TAU,run=[];for(let j=0;j<=26;j++){const f=(j/26-.5)*Math.PI*.98,l=l0+f*.62,vis=Math.cos(l);run.push([R*Math.cos(f)*Math.sin(l),R*Math.sin(f),vis])}const seg=(dx,wd,cl)=>{c.strokeStyle=cl;for(let j=1;j<run.length;j++){const a=run[j-1],b=run[j];if(a[2]<.02||b[2]<.02)continue;const f=(j/26-.5)*Math.PI*.98;c.lineWidth=wd*Math.max(.18,b[2]*Math.cos(f))+1;c.beginPath();c.moveTo(a[0]+dx*b[2],a[1]);c.lineTo(b[0]+dx*b[2],b[1]);c.stroke()}};seg(0,R*.26,'#1d2946');seg(-R*.045,R*.12,'#56678a');seg(R*.13,R*.055,'rgba(255,255,255,.95)')}const v=c.createRadialGradient(-R*.3,-R*.35,R*.3,0,0,R);v.addColorStop(0,'rgba(10,16,34,0)');v.addColorStop(1,'rgba(10,16,34,.6)');c.fillStyle=v;c.fillRect(-R,-R,2*R,2*R);c.restore()},{});
 const bur7=S.group({});bur7.add(burS,burH);bur7.set(-1,{x:XA,z:30,rot:-15});g7.add(bur7);
 const us7=usTip(2.2,{});const us7g=S.group({});us7g.add(us7);us7.set(-1,{sx:-1});us7g.set(-1,{x:XB,y:YC+150,z:30});g7.add(us7g);
 // both hover first, then each one goes to work on its own word
 bur7.k.y=[{t:-1e9,d:0,a:-40,b:-40,e:E.lin}];bur7.to(tCh+.2,{y:YC-250},.4,'soft').to(tBu,{y:YC+22},.42,'io');us7g.k.y=[{t:-1e9,d:0,a:300,b:300,e:E.lin}];us7g.to(tCh+.2,{y:YC-130},.4,'soft').to(tOn+.1,{y:YC-146},.12,'out').to(tOn+.22,{y:YC-130},.3,'spring').to(tUs,{y:YC+150},.45,'io');
 for(let i=0;i<34;i++){const t=tUs+.42+i*.05;if(t<tGp-.2)us7g.to(t,{x:XB+(i&1?-4:4)},.045,'sine')}S.sfx(tBu+.36,'tap',.7);S.sfx(tUs+.4,'tick',.9);S.sfx(tCh-.16,'slide',.6);S.sfx(tOn,'tick',.7);bur7.to(tOn+.1,{y:'-=16'},.12,'out').to(tOn+.22,{y:'+=16'},.3,'spring');
 // chips from the bur, ripples from the ultrasonic tip
 const chips=S.dyn((c,t)=>{const u=t-(tBu+.4);if(u<0)return;const r=rng(9);for(let i=0;i<34;i++){const t0=r()*1.1,a=-Math.PI*(.12+.76*r()),v=190+r()*260,q=3+r()*7,ph=(u-t0)%1.1;if(u<t0||t>tGp-.1+ph*.2)continue;const sd=i&1?1:-1,x=sd*(66+Math.abs(Math.cos(a))*v*ph),y=-6+Math.sin(a)*v*.8*ph+620*ph*ph;c.save();c.translate(x,y);c.rotate(ph*9+i);c.fillStyle=i%3?'#fbe7bb':'#e2b877';c.globalAlpha=clamp((1.1-ph)*3);c.beginPath();c.moveTo(-q,-q*.6);c.lineTo(q,-q*.4);c.lineTo(q*.5,q*.7);c.closePath();c.fill();c.restore()}},{z:34}).set(-1,{x:XA,y:YC});
 const rip=S.dyn((c,t)=>{const u=t-(tUs+.45);if(u<0||t>tGp)return;c.lineCap='round';for(let i=0;i<4;i++){const q=(u*1.9+i/4)%1;c.strokeStyle=`rgba(255,240,180,${(1-q)*.95})`;c.lineWidth=7*(1-q)+2;for(const d of[-1,1]){c.beginPath();c.arc(0,-60,54+q*120,d>0?-.5:Math.PI-.5,d>0?.5:Math.PI+.5);c.stroke()}}},{z:34}).set(-1,{x:XB,y:YC});g7.add(chips,rip);
 const tag7=[S.tag('bur',{size:46,color:'#dfe7f2',ink:'#1b2745',x:414,y:700,lift:16}),S.tag('ultrasonic',{size:46,color:'gold',x:674,y:700,lift:16})];tag7[0].from(tBu,{s:0},.35,'back');tag7[1].from(tUs,{s:0},.35,'back');g7.add(...tag7);
 bur7.show(tCh+.2);us7g.show(tCh+.2);g7.show(tCh-.16).set(-1,{y:900}).to(tCh-.16,{y:0},.44,'out');S.sfx(tCh-.16,'slide',.7);
 {const uB=CELL('bur',false),uG=CELL('bur',true),vB=CELL('us',false),vG=CELL('us',true),tG=tGp-.18,tSm=S.at('b7','smaller'),tSg=S.at('b7','significance');
  const s7=bands(26.5,b7-.14,{top:634,h:290,a:{name:'bur',val:'70.9%',n:141,heal:100,cols:25,rows:6,size:100,bad:uB,good:uG,t0:b7+.2,dt:1.5,tH:tG+.3,dH:.55,tN:tSm-.1},b:{name:'ultrasonic',val:'80.5%',n:149,heal:120,cols:25,rows:6,size:100,bad:vB,good:vG,t0:b7+.25,dt:1.5,tH:tG+.36,dH:.6,tN:tSm+.06}});
  const pt=navyPill('290 patients',912,1290,{size:34});s7.g.add(pt);pop(pt,S.at('b7','trial'));const ns=S.tag('P = .056, not significant',{size:42,color:'#fdf1d4',ink:'#22160c',x:391,y:1290,lift:14});s7.g.add(ns);pop(ns,tJm-.05,'thud');ns.to(tSg,{s:1.08},.1,'out').to(tSg+.1,{s:1},.4,'spring');
  g7.to(tG-.16,{y:940},.38,'in').hide(tG+.24);S.sfx(tG-.14,'whoosh',.5);s7.g.hide(b8+.42)}

 // ================================================================== shot 8: recall films, then the two groups of studies. Each tooth stands for 10%
 const b9=B.b9.t0,tYr=S.at('b8','may'),tMe=S.at('b8','meta-analysis'),tLo=S.at('b8','lower'),tMu=S.at('b8','success'),t80=S.at('b8','80%'),t5=S.at('b8','five');
 const g8=S.group({order:28});{g8.add(wall(c=>{field(c,150,636,780,500,20)}));rise(g8,b8-.14,.48);const win=quad(160,646,920,1126);
  const film=S.group({px:540,py:886});siteAt(film,{x0:560,y0:900,k:.92,o:1,b:1,cold:1,R:()=>920,seed:9,win,tone:XRAY});const cp=creamPlug({});cp.set(-1,{x:560,y:900,s:.92});film.add(cp);g8.add(film);
  const fl=S.dyn((c,t)=>{for(let k=0;k<5;k++){const u=(t-tYr-k*.3)/.26;if(u>0&&u<1){c.fillStyle=`rgba(236,246,255,${(1-u)*.5})`;c.fillRect(160,646,760,480)}}},{});g8.add(fl);
  const lab=S.dyn((c,t)=>{const n=clamp(Math.floor((t-tYr)/.3),-1,4),x0=220,dx=160;c.strokeStyle='#f0c863';c.lineWidth=6;c.beginPath();c.moveTo(x0,1216);c.lineTo(x0+4*dx,1216);c.stroke();for(let k=0;k<5;k++){const on=k<=n,X=x0+k*dx;c.fillStyle=on?'#ffd566':'#1a2f66';c.strokeStyle='#f0c863';c.lineWidth=5;c.beginPath();c.arc(X,1216,38,0,7);c.fill();c.stroke();c.fillStyle=on?'#1b2745':PAL.enamel;c.font=font(42,800);c.textAlign='center';c.fillText(k===4?'5+':String(k+1),X,1231)}c.fillStyle=PAL.enamel;c.font=font(36,700);c.fillText('years at recall',540,1304);c.textAlign='left'},{});g8.add(lab);for(let k=0;k<5;k++)S.sfx(tYr+k*.3,'tick',.6);g8.hide(tMe+.35)}
 const TB=TALL(false),TG=TALL(true),s8=duo(29,tMe-.2,{top:668,h:452,ny:1224,size:114,a:{name:'under 5 years',val:'90%',n:10,heal:9,cols:5,cw:94,ch:202,y:703,m:.97,bad:TB,good:TG,t0:tMe,dt:.5,tH:tLo-.1,dH:.7,tN:tMu-.05},b:{name:'5 years or more',val:'80%',n:10,heal:8,cols:5,cw:94,ch:202,y:703,m:.97,bad:TB,good:TG,t0:tMe+.2,dt:.5,tH:tMu+.1,dH:.6,tN:t80}});
 s8.b.p.to(t5-.04,{s:1.16},.14,'out').to(t5+.1,{s:1},.45,'spring');S.sfx(t5,'tap',.6);
 key(s8.g,540,1304,nB,nG,tMe+.5);const p10=navyPill('1 tooth = 10%',540,1184,{size:28});s8.g.add(p10);pop(p10,tMe+.6);s8.g.hide(b9+.42);

 // ================================================================== shot 9: the healed microsurgery tooth, and what to tell the patient
 const tBe=S.at('b9','better'),tBut=S.at('b9','tell'),t9=S.at('b9','94%'),tEa=S.at('b9','early'),tSel=S.at('b9','selected'),tLi=S.at('b9','lifetime'),X9=300,Y9=1230;
 const g9=S.group({order:30});g9.show(b9-.3).set(-1,{y:900}).to(b9-.3,{y:0},.5,'io');
 const hF=tab([[-400,64],[-300,84],[-200,101],[-100,115],[0,127],[60,133],[120,146],[200,163],[300,172]]),cF=tab([[-400,14],[-200,16],[0,20],[60,24],[120,36],[200,48],[300,54]]),eF=tab([[-400,9],[50,11],[66,12],[120,30],[200,50],[300,60]]);
 const at9=p=>p.map(([x,y])=>[X9+x,Y9+y]),tooth=(q=0,top=-400)=>[at9([...ys(y=>-hF(y)-q,300,top),...ys(y=>hF(y)+q,top,300)])];
 const inner9=S.paper(G.rect(80,560,440,900),{color:'#eccd94',to:'#c08f52',lift:0,shadow:0,thick:0,rough:0,rim:0,plies:0,paint:c=>{const heal=G.blob(X9,784,122,116,{seed:6,amp:.09}),R=G.rect(80,560,440,900);
  M.trabecle(c,R,{seed:51,pitch:46,open:.95,strut:.2,mid:'#a86f3a',mid2:'#7c4e27',deep:'#3f2013',keep:([x,y])=>{const v=y-Y9;return!(v>-430&&Math.abs(x-X9)<hF(clamp(v,-400,300))+44)}});
  // new bone in the old crypt: a finer, paler weave
  M.cut(c,heal,{color:'#fbe6b4',to:'#e6bf7a',lift:3,rough:3});inside(c,heal,()=>{M.trabecle(c,heal,{seed:83,pitch:25,open:.78,strut:.3,mid:'#d39c58',mid2:'#b57c40',deep:'#8a5628',keep:([x,y])=>Math.hypot(x-X9,y-784)<104});});
  // lamina dura, then the ligament with its fibres
  const soc=(q,top)=>at9([...ys(y=>-hF(y)-q,300,top),[-hF(top)*.55,top-q*.9],[hF(top)*.55,top-q*.9],...ys(y=>hF(y)+q,top,300)]);
  M.cut(c,[soc(33,-400)],{color:'#fdf0cf',to:'#d9b272',lift:7,rough:1.2});M.cut(c,[soc(24,-400)],{color:'#efd29a',to:'#c99c58',lift:4,rough:.8});M.hole(c,[soc(15,-400)],{color:'#8d3f33',to:'#5a2424',depth:8,rough:.5});
  M.cut(c,[soc(10,-398)],{color:'#cf7a68',to:'#a85548',lift:0,rough:.3})}});
 g9.add(inner9);
 // the bone hole of the operation. It fills from its walls inwards
 const crypt9=free([X9-140,650,X9+140,930],c=>{['#a8583c','#7f3a2e','#552426','#35161d','#1d0c14'].forEach((q,i)=>M.hole(c,G.blob(X9+i*2,786+i*4,118-i*17,110-i*17,{seed:6+i*0,amp:.07+i*.012}),{color:q,to:mix(q,'ink',.3),depth:10,rough:1.6,lip:'rgba(255,218,176,.45)'}));},{shadow:0,lift:0});crypt9.px=X9;crypt9.py=808;g9.add(crypt9);
 crypt9.to(tBe-.1,{s:.62},.42,'io').to(tBe+.36,{s:.02},.62,'io').hide(tBe+1);S.sfx(tBe-.05,'slide',.5);S.sfx(tBe+.86,'pop',.7);
 const tooth9=S.paper(tooth(),{color:'#fdf7ea',to:'#d6d2cc',lift:24,thick:8,rough:.6,plies:0,seed:93,res:1.5,paint:c=>{
  M.cut(c,[at9([...ys(y=>-hF(y)-4,66,-404),...ys(y=>hF(y)+4,-404,66)])],{color:'#dcb074',to:'#a97a42',lift:2,rough:.4});for(const d of[-1,1])[7.5,4.8,2.4].forEach((w,i)=>stroke(c,at9(ys(y=>d*(hF(y)-1),-398,62)),2*w,i&1?'#b98850':'#ecca92',.85));
  const dn=(q,top)=>[at9([...ys(y=>-lerp(hF(y)-eF(y),cF(y),q),300,top),...ys(y=>lerp(hF(y)-eF(y),cF(y),q),top,300)])];
  M.hole(c,dn(0,-396),{color:'#fdeac0',to:'#e6c080',depth:6,rough:.6,lip:'rgba(255,250,230,.8)'});M.hole(c,dn(.42,-384),{color:'#f2d092',to:'#d8a864',depth:7,rough:.8,lip:'rgba(255,246,216,.7)'});M.hole(c,dn(.72,-372),{color:'#e0b36e',to:'#bb8444',depth:7,rough:.8,lip:'rgba(255,240,205,.6)'});
  const A=[],Bq=[];for(let y=-392,i=0;y<300;y+=5.2,i++)for(const d of[-1,1]){const p=[],w0=cF(y)+3,w1=hF(y)-eF(y)-3;for(let j=0;j<=8;j++){const u=j/8;p.push([d*lerp(w0,w1,u),y+8-u*15+Math.sin(u*6.283)*3.2])}(i&1?A:Bq).push(at9(p))}inside(c,dn(0,-396),()=>{M.lines(c,A,{color:'#7a4a1c',w:1.1,a:.16});M.lines(c,Bq,{color:'#fff6de',w:1.1,a:.2})});
  // enamel rods and the bright cap
  
  const can=(q,a,b)=>[at9([...ys(y=>-cF(y)-q,b,a),...ys(y=>cF(y)+q,a,b)])];M.cut(c,can(6,-390,300),{color:'#fff0cf',to:'#eacb93',lift:3,rough:.3});M.hole(c,can(0,-402,300),{color:'#f59a4d',to:'#c8602a',depth:6,rough:.3,lip:'rgba(255,238,210,.75)',paint:q=>{stroke(q,at9(ys(y=>-cF(y)*.4,-400,40)),4,'rgba(255,240,214,.7)');stroke(q,at9(ys(y=>cF(y)*.45,-400,40)),2,'rgba(120,48,10,.5)')}});
  M.cut(c,can(1,52,300),{color:'#eef4f6',to:'#c2d0d8',lift:4,rough:.4});
  M.hole(c,[at9([[-19,-406],[19,-406],[19,-292],[10,-280],[-10,-280],[-19,-292]])],{color:'#6d3c1a',to:'#2c140a',depth:7,rough:.2});
  M.cut(c,[[[X9-70,Y9-408],[X9+70,Y9-408],[X9+70,Y9-390],[X9-70,Y9-390]]],{color:'#fffaf0',to:'#f6e2b8',lift:4,rough:.4});
  const g=c.createLinearGradient(0,Y9+40,0,Y9+190);g.addColorStop(0,'rgba(12,16,44,0)');g.addColorStop(1,'rgba(12,16,44,.62)');c.fillStyle=g;c.fillRect(0,Y9+20,620,300)}});
 const cp9=creamPlug({res:2.2});cp9.set(-1,{x:X9,y:Y9-400,s:1.07});g9.add(tooth9,cp9);
 const winA=[sm([[X9-168,1480],[X9-172,1235],[X9-182,1110],[X9-186,960],[X9-184,810],[X9-150,690],[X9-74,630],[X9,614],[X9+74,630],[X9+146,690],[X9+172,810],[X9+172,960],[X9+168,1110],[X9+166,1235],[X9+166,1480]])],winB=G.blob(736,850,133,124,{seed:12,amp:.13,lobes:7});
 const plate9=S.paper(G.add(G.rect(-230,430,1470,1070),winA),{color:'#efd3a0',to:'#b98a54',lift:26,thick:11,rough:1.2,plies:0,paint:c=>{const r=rng(17);
  // the roots behind push the bone out in soft ridges
  for(const[x,w,a]of[[-4,105,.55],[948,112,.6],[1230,120,.55]])for(const[dx,col,k]of[[-.32,'255,244,212',a],[.62,'84,42,18',a*.8]]){c.save();c.translate(x+dx*w,1010);c.scale(w*.62/300,1.05);const g=c.createRadialGradient(0,0,0,0,0,300);g.addColorStop(0,`rgba(${col},${k})`);g.addColorStop(.5,`rgba(${col},${k*.55})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(-300,-300,600,600);c.restore()}
  band(c,sm(winA[0].filter((_,i)=>i%5===0)),20,['#fff2d2','#e8cb93','#fbe7bd'],{lift:6});
  for(let i=0;i<150;i++){const x=-150+r()*1380,y=560+r()*500;c.fillStyle=`rgba(94,53,23,${.25+r()*.3})`;c.beginPath();c.ellipse(x,y,1+r()*1.6,1.6+r()*3,0,0,7);c.fill()}
  const v=c.createRadialGradient(300,900,230,300,900,900);v.addColorStop(0,'rgba(255,236,190,.16)');v.addColorStop(.4,'rgba(60,30,30,.06)');v.addColorStop(1,'rgba(40,18,40,.6)');c.fillStyle=v;c.fillRect(-230,430,1470,1070)}});

 g9.add(plate9);
 const crown9=(cx,hwC,y0)=>{const f=tab([[-40,hwC*.72],[40,hwC*.78],[120,hwC*.88],[200,hwC*.96],[300,hwC]]);return S.paper([[...ys(y=>cx-f(y),300,-40),...ys(y=>cx+f(y),-40,300)].map(([x,y])=>[x,y0+y])],{color:'#fdf6e6',to:'#cfd6e0',lift:20,thick:8,rough:.5,plies:0,paint:c=>{let g=c.createLinearGradient(0,y0-20,0,y0+130);g.addColorStop(0,'rgba(222,170,96,.62)');g.addColorStop(1,'rgba(240,214,160,0)');c.fillStyle=g;c.fillRect(cx-hwC,y0-60,2*hwC,220);
   for(const[u,w,a]of[[-.62,.22,.75],[-.05,.2,.5],[.5,.16,.35]]){g=c.createLinearGradient(cx+(u-w)*hwC,0,cx+(u+w)*hwC,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(cx-hwC,y0-40,2*hwC,360)}for(const u of[-.34,.24]){g=c.createLinearGradient(cx+(u-.16)*hwC,0,cx+(u+.16)*hwC,0);g.addColorStop(0,'rgba(110,120,150,0)');g.addColorStop(.5,'rgba(120,128,160,.2)');g.addColorStop(1,'rgba(110,120,150,0)');c.fillStyle=g;c.fillRect(cx-hwC,y0-40,2*hwC,360)}
   const A=[];for(let i=0;i<17;i++){const y=y0+4+i*8;A.push(sm([[cx-hwC,y+26],[cx-hwC*.5,y+6],[cx,y],[cx+hwC*.5,y+6],[cx+hwC,y+26]]))}M.lines(c,A,{color:'#a08050',w:1.1,a:.16,emboss:.6});
   g=c.createLinearGradient(0,y0+64,0,y0+176);g.addColorStop(0,'rgba(12,16,44,0)');g.addColorStop(1,'rgba(12,16,44,.6)');c.fillStyle=g;c.fillRect(cx-hwC-20,y0,2*hwC+40,320)}})};
 g9.add(crown9(-4,128,1246));
 const gumT=(x)=>1104+tn2(x/90)*18+tn(x/37)*6,gumP={color:'#e48a8c',to:'#a5434f',lift:22,thick:10,rough:1.2,plies:0,paint:c=>{const r=rng(21);
  const e1=[],e2=[];for(let x=-160;x<=1260;x+=16)(x<X9?e1:e2).push([x,gumT(x)]);for(const e of[e1.filter(p=>p[0]<118),e2.filter(p=>p[0]>482)])band(c,e,22,['#f9c4bc','#d9757c','#f0a6a4'],{lift:5});
  for(let i=0;i<900;i++){const x=-150+r()*1400,y=1100+r()*200;c.fillStyle=i&1?'rgba(126,30,50,.22)':'rgba(255,226,220,.26)';c.beginPath();c.ellipse(x,y,2.1,1.6,0,0,7);c.fill()}
  const v=c.createLinearGradient(0,1240,0,1404);v.addColorStop(0,'rgba(20,10,40,0)');v.addColorStop(1,'rgba(20,10,40,.66)');c.fillStyle=v;c.fillRect(-160,1240,1420,240)}};
 const topL=[],topR=[];for(let x=-160;x<=104;x+=12)topL.push([x,gumT(x)]);for(let x=496;x<=1260;x+=12)topR.push([x,gumT(x)]);
 const gumL=S.paper([[...topL,...sm([[104,gumT(104)],[110,1120],[122,1190],[150,1246],[166,1296],[158,1356],[146,1420],[138,1480]]),...sm([[118,1480],[104,1400],[92,1330],[58,1270],[-4,1244],[-66,1270],[-104,1340],[-136,1480]]),[-160,1480]]],{...gumP,seed:31});
 const gumR=S.paper([[...topR,[1260,1220],...sm([[1236,1220],[1150,1252],[1108,1330],[1094,1410],[1084,1480]]),...sm([[1074,1480],[1062,1410],[1044,1340],[1010,1276],[948,1246],[886,1276],[850,1340],[832,1410],[822,1480]]),...sm([[808,1480],[796,1400],[776,1330],[730,1262],[644,1232],[558,1262],[512,1330],[492,1400],[478,1480]]),...sm([[462,1480],[454,1420],[442,1356],[434,1296],[450,1246],[478,1190],[490,1120],[496,gumT(496)]])]],{...gumP,seed:32});
 g9.add(gumL,gumR);
 const PANEL=(o={})=>S.paper(G.rect(556,430,700,1010),{color:'#25488f',to:'#0c1a3e',lift:24,thick:8,rough:0,rim:0,plies:0,paint:c=>{const g=c.createRadialGradient(810,850,40,810,850,520);g.addColorStop(0,'rgba(130,172,246,.34)');g.addColorStop(1,'rgba(4,9,30,.45)');c.fillStyle=g;c.fillRect(556,430,700,1010);M.cut(c,G.rect(556,430,12,1010),{color:'#f3cf74',to:'#a8701c',lift:5,rough:0})},...o});
 // first the old way beside it
 const o9=S.group({});o9.add(PANEL());siteAt(o9,{x0:850,y0:960,k:.86,o:0,b:0,R:()=>1140,seed:5,win:quad(568,440,1140,1430)});{const a=amalgam();a.set(-1,{x:850,y:960+cutAt(0,0)*.86,rot:cutRot(0),s:.86});o9.add(a)}
 const po=pill('old way',850,1262,false),pm=pill('microsurgery',X9,1262,true);o9.add(po);g9.add(o9,pm);pm.to(tBe,{s:1.12},.14,'out').to(tBe+.14,{s:1},.45,'spring');
 const wm=S.glow({x:X9,y:850,r:380,color:'#ffd58a',a:0});wm.to(tBe,{a:.45},.5,'soft').to(tBut,{a:.2},.6);g9.add(wm);
 // then the resident tells the patient
 const c9=S.group({});c9.add(PANEL());const pat=K.person(S,{role:'patient',skin:'tan',hair:'short',hairColor:'grey',mood:'calm',pose:'rest',x:690,y:1404,s:.56}),res=K.person(S,{role:'resident',skin:'brown',hair:'bun',hairColor:'black',mood:'calm',pose:'rest',x:936,y:1404,s:.56});c9.add(pat,res);
 c9.set(-1,{x:640}).show(tBut-.42).to(tBut-.42,{x:0},.5,'out');S.sfx(tBut-.4,'slide',.7);o9.hide(tBut+.15);res.nod(tBut+.2,5,.5);pat.nod(tSel+.3,6,.5);
 const n94=num('94%',812,752,166,'#ffd566',GOLDN),e1=S.tag('early result',{size:44,color:'#fdf1d4',ink:'#22160c',x:812,y:858,lift:12}),e2=S.tag('selected cases',{size:44,color:'#fdf1d4',ink:'#22160c',x:812,y:929,lift:12});
 land(n94,t9);pop(e1,tEa-.05,'thud');pop(e2,tSel-.05,'thud');c9.add(n94,e1,e2);
 const lf=S.group({px:812,py:994});lf.add(S.tag('not for life',{size:44,color:'#a8202c',ink:'#fff4e0',x:812,y:1000,lift:12}));pop(lf,S.at('b9','not')-.03,'thud');c9.add(lf);g9.add(c9);pat.mood&&0;
};
