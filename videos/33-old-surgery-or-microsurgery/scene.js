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
 const PITP='M-44 0 L44 0 C47 26 32 47 0 48 C-32 47 -47 26 -44 0Z',pitHole=(o={})=>free([-56,-8,56,60],c=>M.hole(c,'M-47 -1 L47 -1 C50 27 34 50 0 51 C-34 50 -50 27 -47 -1Z',{color:'#6d3c1a',to:'#2c140a',depth:7,rough:.2}),{shadow:0,lift:0,...o});
 const amalgam=(o={})=>free([-56,-8,56,60],c=>{M.hole(c,'M-47 -1 L47 -1 C50 27 34 50 0 51 C-34 50 -50 27 -47 -1Z',{color:'#6d3c1a',to:'#2c140a',depth:4,rough:.2});M.cut(c,PITP,{color:'#c9d0da',to:'#5f6876',lift:0,rough:.5,rim:1.2,paint:q=>{const r=rng(4);for(let i=0;i<46;i++){const x=-44+r()*88,y=r()*48,w=4+r()*11;q.fillStyle=r()>.5?'rgba(255,255,255,.32)':'rgba(24,32,50,.30)';q.beginPath();q.moveTo(x,y);q.lineTo(x+w,y+r()*6);q.lineTo(x+w*.6,y+w*.8);q.closePath();q.fill()}M.foil(q,-46,-2,92,54,{a:.75,angle:28});for(let i=0;i<9;i++){q.fillStyle='rgba(18,24,38,.65)';q.beginPath();q.arc(-34+r()*68,5+r()*34,1+r()*2,0,7);q.fill()}}})},{lift:0,shadow:0,...o});
 const creamPlug=(o={})=>free([-24,-14,24,126],c=>{const r=rng(8);M.cut(c,'M-17 0 L17 0 L16.5 104 Q15 117 0 119 Q-15 117 -16.5 104Z',{color:'#fffdf4',to:'#e9dcbc',lift:0,rough:.3,rim:1.3,paint:q=>{const g=q.createLinearGradient(-17,0,17,0);g.addColorStop(0,'rgba(160,126,74,.25)');g.addColorStop(.3,'rgba(255,255,255,.7)');g.addColorStop(.62,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(120,84,40,.42)');q.fillStyle=g;q.fillRect(-20,-10,40,140);for(let i=0;i<60;i++){q.fillStyle=r()>.5?'rgba(150,118,70,.35)':'rgba(255,255,255,.7)';q.beginPath();q.arc(-16+r()*32,2+r()*114,.7+r()*1.3,0,7);q.fill()}}})},{lift:0,shadow:0,...o});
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
 const cavityPaint=(o,T,cold)=>c=>{const cc=+cold,cav=cavity(o),C0=o<.5?[-6,-86]:[2,-44],R0=['#e2867f','#c24a54','#8e2236','#4d0f20','#14050b'].map((q,i)=>mix(q,['#a3a7b1','#7f8496','#5f647c','#2f354f','#131728'][i],cc));
  R0.forEach((col,i)=>{const s=1-i*.2,sh=G.tf(i?bowl(o):cav,{x:C0[0]*(1-s)+i*3,y:C0[1]*(1-s)+i*3,s}),bb=G.bbox(sh);M.hole(c,sh,{color:col,to:mix(col,'ink',.22),depth:i?13:9,rough:i?2.4:0,lip:cc>.5?'rgba(222,232,248,.36)':'rgba(255,214,200,.42)'});
   // cancellous bone on the far wall: small dark pores, fewer as it goes deeper
   if(i<2){const r=rng(31+i*7+o*3),n=o<.5?22-i*9:12-i*5;inside(c,sh,()=>{for(let j=0;j<n;j++){const x=bb.x+r()*bb.w,y=bb.y+r()*bb.h,q=3+r()*7*(1-i*.14);M.hole(c,G.blob(x,y,q*1.25,q*.85,{seed:j+i*50,amp:.3}),{color:mix(col,'ink',.55),depth:3,rough:0,tex:0,lip:cc>.5?'rgba(222,232,248,.22)':'rgba(255,214,170,.26)'})}})}});
  inside(c,cav,()=>{const r=rng(12+o*7);
   if(cc<.5){const V=o<.5?[[-236,-150,25,120],[70,-268,120,110],[150,-40,200,90]]:[[-226,-96,20,80],[96,-128,150,70]];V.forEach(([x,y,d,l],i)=>M.vessels(c,{from:[x,y],dir:d,len:l,w:10,color:'#7c1226',seed:4+i,depth:1,side:0,curl:.5,lift:2}))}});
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
 const irm=(o={})=>free([-56,-8,56,60],c=>{M.hole(c,'M-47 -1 L47 -1 C50 27 34 50 0 51 C-34 50 -50 27 -47 -1Z',{color:'#6d3c1a',to:'#2c140a',depth:4,rough:.2});M.cut(c,PITP,{color:'#fffdf4',to:'#e0d2ae',lift:0,rough:.4,rim:1.3,paint:q=>{const r=rng(8);for(let i=0;i<40;i++){q.fillStyle=r()>.5?'rgba(150,118,70,.35)':'rgba(255,255,255,.7)';q.beginPath();q.arc(-40+r()*80,3+r()*40,.7+r()*1.3,0,7);q.fill()}}})},{lift:0,shadow:0,...o});
 // one whole operated upper incisor, root up, drawn once at 100 x H. kind old | new | bur | us; state true = bone healed, false = lesion still there, 2 = just operated; film = radiograph
 const rgbOf=q=>{const m=String(mix(q,q,0)).match(/[0-9a-f]{2}/gi),d=String(mix(q,q,0)).match(/\d+/g);return String(mix(q,q,0))[0]==='#'?m.slice(0,3).map(z=>parseInt(z,16)):d.slice(0,3).map(Number)},XRAY=q=>{const[a,b,e]=rgbOf(q),l=clamp((a*.3+b*.59+e*.11)/255);return l<.5?mix('#050b1c','#5f8fd0',l*2):mix('#5f8fd0','#f2f7ff',l*2-1)};
 // one counted tooth, root up: cut root end and the bone above it. kind old | new | bur | us; st true = bone closed, false = crypt still open
 const TILE=(kind,st,o={})=>{const film=o.film,whole=o.whole,H=whole?230:150,k=4,cv=createCanvas(100*k,H*k),c=cv.getContext('2d'),r=rng(whole?11:7);c.scale(k,k);
  const C=film?{b:'#4273b8',b2:'#1d3c74',fr:'#dfeaff',d:'#e6efff',d2:'#a9c1e8',gp:'#ffffff',pdl:'#0d1d40',les:'#050b1c',rim:'#86a9dc'}:{b:'#e8c98f',b2:'#ad7b40',fr:'#f8e7c2',d:'#fcebc4',d2:'#cfa064',gp:'#f08a34',pdl:'#b5565a',les:'#1d070e',rim:'#e2414b'};
  c.beginPath();c.roundRect(2,2,96,H-4,film?5:11);c.fillStyle=C.fr;c.fill();c.beginPath();c.roundRect(6,6,88,H-12,film?3:8);c.save();c.clip();c.fillStyle=C.b;c.fillRect(0,0,100,H);
  const yc=whole?58:76,yb=whole?150:H+12,bev=kind==='old'?12:0,w0=whole?15:23,w1=whole?23:30;
  c.globalAlpha=.8;for(let y=12;y<(whole?126:H);y+=13)for(const x of[14,27,73,86]){if(y>yc-6&&Math.abs(x-50)<w1+8)continue;c.fillStyle=C.b2;c.beginPath();c.ellipse(x+r()*5-2,y+r()*5-2,3+r()*1.6,3.6+r()*1.8,r(),0,TAU);c.fill()}
  if(st===true)for(const[x,y]of[[40,yc-30],[60,yc-28],[50,yc-16],[38,yc-48],[62,yc-50],[50,yc-40]]){c.fillStyle=C.b2;c.beginPath();c.ellipse(x,y,3.6,3,0,0,TAU);c.fill()}c.globalAlpha=1;
  if(st!==true){c.fillStyle=C.les;c.beginPath();c.ellipse(50,yc-(whole?8:16),whole?34:38,whole?44:56,0,0,TAU);c.fill();c.strokeStyle=C.rim;c.lineWidth=film?1.6:3.4;c.stroke()}
  if(whole){c.fillStyle='#14265a';c.fillRect(0,150,100,H);c.fillStyle='#e58a8c';c.beginPath();c.moveTo(0,126);c.lineTo(100,126);c.lineTo(100,180);c.quadraticCurveTo(80,176,76,156);c.quadraticCurveTo(50,138,24,156);c.quadraticCurveTo(20,176,0,180);c.closePath();c.fill();c.fillStyle='#f6b9b3';c.fillRect(0,126,100,4)}
  c.beginPath();c.moveTo(50-w1,yb);c.lineTo(50-w0,yc+bev);c.lineTo(50+w0,yc-bev);c.lineTo(50+w1,yb);c.closePath();c.strokeStyle=C.pdl;c.lineWidth=5;c.lineJoin='round';c.stroke();c.fillStyle=C.d;c.fill();
  for(const d of[-1,1]){c.strokeStyle=C.d2;c.lineWidth=3;c.beginPath();c.moveTo(50+d*(w1-3),yb);c.lineTo(50+d*(w0-3),yc-d*bev+4);c.stroke()}
  c.fillStyle=C.gp;c.fillRect(46.2,yc+2,7.6,yb-yc+(whole?12:0));
  c.save();c.translate(50,yc);c.rotate(Math.atan2(-bev,w0));c.lineWidth=1.2;c.strokeStyle=film?'#6f93cc':'#5a3a1c';
  if(kind==='old'||kind==='bur'){c.fillStyle=kind==='old'&&!film?'#7c889c':'#ffffff';c.beginPath();c.moveTo(-14,0);c.lineTo(14,0);c.bezierCurveTo(15,11,9,17,0,17);c.bezierCurveTo(-9,17,-15,11,-14,0);c.fill();c.stroke()}
  else{c.fillStyle='#ffffff';c.beginPath();c.roundRect(-5.6,0,11.2,whole?26:33,[0,0,4,4]);c.fill();c.stroke()}c.restore();
  if(whole){c.beginPath();c.moveTo(26,153);c.quadraticCurveTo(50,139,74,153);c.bezierCurveTo(79,170,83,192,82,208);c.quadraticCurveTo(82,217,73,217);c.lineTo(27,217);c.quadraticCurveTo(18,217,18,208);c.bezierCurveTo(17,192,21,170,26,153);c.closePath();const g=c.createLinearGradient(18,0,82,0);g.addColorStop(0,'#e9e3d2');g.addColorStop(.3,'#ffffff');g.addColorStop(.7,'#f6f1e4');g.addColorStop(1,'#cfd3dc');c.fillStyle=g;c.fill();c.strokeStyle='#9aa3b8';c.lineWidth=1.4;c.stroke();c.fillStyle='rgba(222,178,104,.4)';c.beginPath();c.moveTo(27,154);c.quadraticCurveTo(50,141,73,154);c.quadraticCurveTo(50,152,27,154);c.fill();for(const x of[40,60]){c.strokeStyle='rgba(150,160,186,.35)';c.lineWidth=2;c.beginPath();c.moveTo(x,166);c.lineTo(x+(x-50)*.2,212);c.stroke()}}
  c.restore();const b=createCanvas(200,2*H),q=b.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(cv,0,0,200,2*H);return b},CELL=(k,st,f)=>TILE(k,st,{film:f}),TALL=st=>TILE('new',st,{whole:true});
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
  L.add(edge(537));R.add(edge(543));const a=fillL(),b=creamPlug();a.set(-1,{x:X1,y:Y1+cutAt(0,0)*k1,rot:cutRot(0),s:k1});b.set(-1,{x:X2,y:Y1+cutAt(1,0)*k1,s:k1});const ph=free([-24,-8,24,126],c=>M.hole(c,'M-18 -1 L18 -1 L17.5 105 Q16 119 0 121 Q-16 119 -17.5 105Z',{color:'#6d3c1a',to:'#2c140a',depth:7,rough:.2}),{shadow:0,lift:0});ph.set(-1,{x:X2,y:Y1+cutAt(1,0)*k1+2,s:k1});R.add(ph);{const h0=pitHole();h0.set(-1,{x:X1,y:Y1+cutAt(0,0)*k1,rot:cutRot(0),s:k1});L.add(h0)}L.add(a);R.add(b);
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
 S.cam.to(.2,{s:1.03},t1-.3,'sine').to(b2-.25,{s:1},.5);
 s1.g.hide(b2+.4);S.coverAt=tH+.62;

 // two bands, one above the other, each the full width: name at the left, the result on a navy plate over the band's right end
 const bands=(ord,t,o)=>{const g=S.group({order:ord}),hh=o.hh||86,fh=o.fh||220,pw=o.pw||300,Y=i=>o.top+i*(hh+fh+10);g.add(wall(c=>{for(const i of[0,1]){field(c,40,Y(i)+hh,1000,fh,16);field(c,1040-pw,Y(i)-2,pw,hh+18,18)}}));rise(g,t);
  const sw=S.dyn((c,q)=>{for(const[i,t0,d]of(o.sweep||[])){const u=(q-t0)/d;if(u<=0||u>=1)continue;const x=lerp(-80,1120,u),gr=c.createLinearGradient(x-130,0,x+130,0);gr.addColorStop(0,'rgba(255,240,196,0)');gr.addColorStop(.5,'rgba(255,240,196,.5)');gr.addColorStop(1,'rgba(255,240,196,0)');c.save();c.beginPath();c.roundRect(46,Y(i)+hh+6,988,fh-12,10);c.clip();c.globalCompositeOperation='lighter';c.fillStyle=gr;c.fillRect(x-130,Y(i)+hh,260,fh);c.restore()}},{});
  const r=[o.a,o.b].map((q,i)=>{const y=Y(i)+hh,cw=984/q.cols,ch=(fh-12)/q.rows;const T=teeth({...q,x:48,y:y+6,cw,ch,m:.95});g.add(T);const p=pill(q.name,40+(q.name.length*21+58)/2,Y(i)+hh/2+2,!!i,{size:40}),N=num(q.val,1040-pw/2,Y(i)+(hh+16)/2-15,o.size||100,i?'#ffd566':'#eef3fb',i?GOLDN:SILV);g.add(p,N);land(N,q.tN);return{T,p,N}});g.add(sw);return{g,r,Y,yk:Y(1)+hh+fh+36}};

 // ================================================================== shot 2: 59 and 94 of every 100 teeth
 const oB=CELL('old',false),oG=CELL('old',true),nB=CELL('new',false),nG=CELL('new',true),tTr=S.at('b2','traditional'),t59=S.at('b2','59%'),tMi=S.at('b2','microsurgery'),tN2=S.at('b2','94%');
 const key=(g,x,y,bad,good,t,la='lesion',lb='healed')=>{const d=S.dyn((c,q)=>{const a=clamp((q-t)/.3);if(a<=0)return;c.globalAlpha=a;c.font=font(34,700);c.fillStyle=PAL.enamel;c.textBaseline='middle';const w1=c.measureText(lb).width,w2=c.measureText(la).width,W=46+w1+44+46+w2;let X=x-W/2;const iw=48*good.width/good.height;c.drawImage(good,X+21-iw/2,y-24,iw,48);c.fillText(lb,X+48,y+2);X+=46+w1+44;c.drawImage(bad,X+21-iw/2,y-24,iw,48);c.fillText(la,X+48,y+2);c.globalAlpha=1;c.textBaseline='alphabetic'},{});g.add(d);return d};
 const duo=(ord,t,o)=>{const g=S.group({order:ord}),bw=wall(c=>{field(c,34,o.top,490,o.h);field(c,556,o.top,490,o.h)});g.add(bw);rise(g,t);const mk=(q,x,gold)=>{const T=teeth({...q,x:x-q.cols*q.cw/2,y:q.y});g.add(T);const p=pill(q.name,x,o.top+(o.py??0),gold,{size:38});g.add(p);const N=num(q.val,x,o.ny,o.size||138,gold?'#ffd566':'#eef3fb',gold?GOLDN:SILV);g.add(N);land(N,q.tN);return{T,p,N}};return{g,a:mk(o.a,279,false),b:mk(o.b,801,true)}};
 const s2=bands(21,b2-.12,{top:640,sweep:[[0,tTr-.1,1.5],[1,tMi-.25,1.1]],a:{name:'old way',val:'59%',n:100,heal:59,cols:25,rows:4,bad:oB,good:oG,t0:b2-1,dt:.2,tH:t59-.55,dH:.75,tN:t59},b:{name:'microsurgery',val:'94%',n:100,heal:94,cols:25,rows:4,bad:nB,good:nG,t0:b2-1,dt:.2,tH:tMi+.25,dH:1.05,tN:tN2}});
 key(s2.g,330,s2.yk,oB,oG,b2+.5,'failure','success');S.sfx(t59-.5,'slide',.5);S.sfx(tMi+.25,'slide',.5);S.sfx(tTr,'whoosh',.3);
 const per=navyPill('per 100 teeth',880,s2.yk,{size:32});s2.g.add(per);pop(per,b2+.6);s2.g.hide(b3+.45);
 // slow push to the top band, then travel down to the lower one, and back out for the pair of numbers
 S.cam.to(b2+.5,{s:1.03,y:16},tTr-b2,'sine').to(tMi-.5,{s:1.03,y:26},.9,'io').to(tN2+.55,{s:1,y:0},.7,'io');

 // ================================================================== shot 3: 12 studies of the old operation, 9 of microsurgery, none with both
 const tSep=S.at('b3','separate'),tSt=S.at('b3','stacks'),tNo=S.at('b3','none'),tBo=S.at('b3','both');
 const g3=S.group({order:22});g3.add(wall());rise(g3,b3-.12,.45);
 // one study = one journal offprint with the root end it tested, cropped from the close-up of shot 1
 const OW=132,OH=188,OFF=kind=>{const k=3,cv=createCanvas(OW*k,OH*k),c=cv.getContext('2d'),o=kind==='old'?0:1,A=anat(430),sc=.33,x0=74,y0=kind==='old'?116:92,R=()=>190;c.scale(k,k);
   c.beginPath();c.roundRect(0,0,OW,OH,7);c.clip();c.fillStyle='#fbf4e2';c.fillRect(0,0,OW,OH);const pg=c.createLinearGradient(0,0,OW,OH);pg.addColorStop(0,'rgba(255,255,255,.5)');pg.addColorStop(1,'rgba(190,160,110,.28)');c.fillStyle=pg;c.fillRect(0,0,OW,OH);
   c.fillStyle='#14265a';c.fillRect(0,0,12,OH);c.fillStyle='#2c4688';c.fillRect(9,0,3,OH);c.fillStyle='#e2b548';c.beginPath();c.moveTo(OW-30,0);c.lineTo(OW,0);c.lineTo(OW,30);c.closePath();c.fill();c.fillStyle='#a8701c';c.beginPath();c.moveTo(OW-30,0);c.lineTo(OW-26,0);c.lineTo(OW,26);c.lineTo(OW,30);c.closePath();c.fill();
   c.fillStyle='#22366e';c.fillRect(20,10,58,4.5);c.fillStyle='#9aa3b8';c.fillRect(20,19,40,3);
   c.save();c.beginPath();c.roundRect(20,28,104,152,4);c.clip();c.fillStyle='#3a0c1a';c.fillRect(0,0,OW,OH);c.translate(x0,y0);c.scale(sc,sc);A.cavityPaint(o,WARM,0)(c);
   c.save();trace(c,A.boneS(o,R));c.clip('evenodd');c.fillStyle='#efd39c';c.fillRect(-600,-700,1200,1500);A.bonePaint(o,R,WARM,0,kind==='old'?5:9)(c);c.restore();
   c.save();trace(c,A.rootS(o));c.clip('evenodd');A.rootPaint(o,WARM)(c);c.restore();
   c.save();c.translate(0,cutAt(o,0));if(o)M.cut(c,'M-20 0 L20 0 L19 110 Q17 124 0 126 Q-17 124 -19 110Z',{color:'#ffffff',to:'#efe6cc',lift:0,rough:.2,rim:3});else{c.rotate(cutRot(0)*RAD);M.cut(c,'M-52 0 L52 0 C55 30 38 55 0 56 C-38 55 -55 30 -52 0Z',{color:'#aeb8c6',to:'#566174',lift:0,rough:.3,rim:3})}c.restore();c.restore();
   c.strokeStyle='#22366e';c.lineWidth=1.6;c.beginPath();c.roundRect(20,28,104,152,4);c.stroke();c.strokeStyle='rgba(120,90,40,.55)';c.lineWidth=1.5;c.beginPath();c.roundRect(.75,.75,OW-1.5,OH-1.5,7);c.stroke();return cv};
 const card3=(x,y,img,rot)=>{const p=S.paper(G.rrect(x-OW/2,y-OH/2,OW,OH,7),{px:x,py:y,color:'#fbf4e2',to:'#e6d8b6',lift:9,thick:3,rough:0,plies:0,rim:0,res:2,paint:c=>c.drawImage(img,x-OW/2,y-OH/2,OW,OH)});p.set(-1,{rot});return p};
 const pile3=(img,xr,cols,n,d,seed)=>{const h=S.group({}),r=rng(seed);for(let i=0;i<n;i++){const X=xr+(i%cols)*104+(r()-.5)*8,Y=744+Math.floor(i/cols)*160+(r()-.5)*8,p=card3(X,Y,img,(r()-.5)*7);p.to(b3+.2+i*.05,{s:1.07},.1,'out').to(b3+.3+i*.05,{s:1},.3,'spring');if(i%4===0)S.sfx(b3+.2+i*.05,'flip',.3);h.add(p)}h.set(-1,{x:-d*40}).to(tSep-.05,{x:0},.55,'back');g3.add(h);return h};
 pile3(OFF('old'),106,4,12,-1,3);pile3(OFF('new'),766,3,9,1,8);
 const n12=num('12',116,1262,132,'#eef3fb',SILV),n9=num('9',742,1262,132,'#ffd566',GOLDN),lb3=(a,b,x)=>S.dyn(c=>{c.textAlign='left';c.fillStyle=PAL.enamel;c.font=font(40,700);c.fillText(a,x,1252);c.fillText(b,x,1296);c.textAlign='left'},{});
 land(n12,tSt);land(n9,tSt+.24);const l12=lb3('old-way','studies',204),l9=lb3('microsurgery','studies',796);l12.show(tSt+.1);l9.show(tSt+.34);g3.add(l12,l9,n12,n9);
 // the study that would settle it: one offprint with both operations. It does not exist, so only its outline is there
 const emp=S.dyn((c,t)=>{const u=E.out(clamp((t-tNo+.1)/.35));if(u<=0)return;c.globalAlpha=u;c.setLineDash([13,9]);c.lineWidth=4.5;c.strokeStyle='#ffd566';c.beginPath();c.roundRect(-OW/2,-OH/2,OW,OH,8);c.stroke();c.lineWidth=3;c.strokeStyle='rgba(238,243,251,.7)';c.beginPath();c.moveTo(-OW/2+13,-OH/2+4);c.lineTo(-OW/2+13,OH/2-4);c.moveTo(OW/2-30,-OH/2+2);c.lineTo(OW/2-2,-OH/2+30);c.stroke();c.setLineDash([]);c.globalAlpha=1},{});emp.set(-1,{x:592,y:820,s:1.12});g3.add(emp);
 const n0=num('0',592,1076,150,'#ffd566',GOLDN);land(n0,tNo+.1);const lb0=S.text('tested both',{x:592,y:1168,size:34,color:'enamel',thick:2,lift:5});pop(lb0,tBo-.1);emp.to(tBo,{s:1.2},.12,'out').to(tBo+.12,{s:1.12},.4,'spring');g3.add(n0,lb0);g3.hide(b4+.4);

 // ================================================================== shot 4: one root end, converted step by step, then through the microscope
 const tW=S.at('b4','smaller'),tBv=S.at('b4','shallower'),tU=S.at('b4','ultrasonic'),tHi=S.at('b4','high'),tAm=S.at('b4','no'),b5=B.b5.t0,X4=600,Y4=1062,K4=1.42;
 const param=(fn,mk,steps=12)=>{const n=mk(0),c={};n.bakeAt=m=>{const i=Math.round(clamp(m)*steps);if(!c[i]){if(i){const q=mk(i/steps);S.nodes.pop();c[i]=q.bake()}else c[0]=n.bake()}return c[i]};return n};
 const A4=anat(700),W4=quad(-22,446,1102,1440),f4=s=>clipTo(G.tf(s,{x:X4,y:Y4,s:K4}),W4),p4=fn=>c=>{c.save();c.translate(X4,Y4);c.scale(K4,K4);fn(c);c.restore()},R4=()=>(1120-X4)/K4,T4=m=>WARM;
 const g4=S.group({px:540,py:940,order:23});g4.show(b4-.3);
 const card=S.paper(G.rect(-40,428,1160,1030),{color:'#fbf7ec',to:'#d9cfb8',lift:30,thick:8,rough:.8,plies:0,paint:c=>{M.hole(c,G.rect(-22,446,1124,994),{color:'#1c2b4c',to:'#0b1228',depth:12,rough:.4,paint:q=>{const g=q.createRadialGradient(150,820,20,150,820,560);g.addColorStop(0,'rgba(96,128,190,.5)');g.addColorStop(1,'rgba(8,14,34,0)');q.fillStyle=g;q.fillRect(-40,428,1160,1030)}})}});
 // cheek and lifted flap at the left, behind everything that matters
 const flapPaint=e=>c=>{band(c,e,92,['#b84d62','#c65f70','#d27480','#c9606e'],{lift:7});band(c,e,13,['#fbe9d6','#f1d2bc'],{lift:4});const r=rng(6),bb=G.bbox([e]);for(let i=0;i<260;i++){c.fillStyle=i&1?'rgba(150,50,60,.2)':'rgba(255,232,224,.32)';c.beginPath();c.ellipse(bb.x-260+r()*(bb.w+250),bb.y+r()*bb.h,2.4,1.7,0,0,7);c.fill()}};
 const fe4=sm([[52,440],[112,520],[136,640],[130,770],[104,900],[112,1040],[152,1180],[170,1310],[164,1450]]);
 const flap4=S.paper(clipTo([[[-60,440],...fe4,[-60,1450]]],W4),{color:'#f2a596',to:'#d9796f',lift:16,thick:9,rough:1.2,plies:0,paint:flapPaint(fe4)});
 const retr4=free([-40,440,260,830],c=>{const p=sm([[-60,486],[40,520],[118,586],[162,672],[190,764],[204,812]]);M.cut(c,G.strip(p,t=>lerp(46,30,t)),{color:'#e3ebf5',to:'#5d6c88',lift:8,rough:0,rim:1.4,paint:q=>{stroke(q,p.map(([x,y])=>[x-7,y-8]),7,'rgba(255,255,255,.8)');stroke(q,p.map(([x,y])=>[x+9,y+9]),6,'rgba(20,30,56,.45)')}})},{lift:14,tex:.12});
 g4.add(card,flap4);
 const floor4=param(0,m=>S.paper(f4(A4.cavity(m).concat([[[-hw(A4.sill(m))-GAP-6,A4.sill(m)],[hw(160)+GAP+6,60],[hw(700)+GAP+6,700],[-hw(700)-GAP-6,700]]])),{color:'#4a2620',to:'#241019',lift:16,thick:5,rim:0,rough:0,plies:0,paint:p4(A4.cavityPaint(m,T4(m),0))}));
 const bone4=param(0,m=>S.paper(f4(A4.boneS(m,R4)),{color:T4(m)('#efd39c'),to:T4(m)('#cfa462'),lift:22,thick:8,rough:1.6,plies:0,seed:88,paint:p4(A4.bonePaint(m,R4,T4(m),0,23))}));
 const root4=param(0,m=>S.paper(f4(A4.rootS(m)),{color:T4(m)('dentin'),lift:18,thick:7,rough:.8,plies:0,seed:89,paint:p4(A4.rootPaint(m,T4(m)))}));
 g4.add(card,flap4);g4.add(floor4,bone4,root4,retr4);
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
 const wBack=wire([0,1]),wFront=wire([2,3]);const prep4=free([-24,-8,24,126],c=>M.hole(c,'M-18 -1 L18 -1 L17.5 105 Q16 119 0 121 Q-16 119 -17.5 105Z',{color:'#6d3c1a',to:'#2c140a',depth:7,rough:.2}),{shadow:0,lift:0,res:1.6});prep4.set(-1,{x:X4,y:Y4+2,s:K4}).show(tU+.4).from(tU+.4,{sy:.15},.9,'out');prep4.py=-6;g4.add(wBack);g4.add(prep4,amB,bur4,us4,buzz,wFront);for(let i=0;i<4;i++)S.sfx(tSv+i*.24,'tick',.5);S.sfx(tOc,'tap',.6);
 g4.set(-1,{y:960}).to(b4-.3,{y:0},.5,'out').to(b4+.4,{s:1.045},b5-b4,'sine');S.sfx(b4-.3,'whoosh',.8);
 // through the microscope: the same root end, much larger in a round field
 const circ=(x,y,r,n=72)=>[...Array(n)].map((_,i)=>[x+r*Math.cos(i/n*TAU),y+r*Math.sin(i/n*TAU)]);
 const ovo=r=>[...Array(40)].map((_,i)=>{const a=i/40*TAU,k=1+.09*Math.cos(a-2.5)+.045*Math.cos(2*a+.5);return[Math.cos(a)*r*1.08*k,Math.sin(a)*r*.95*k]});
 const mirrorPaint=(c,R,{fill=false}={})=>{c.save();c.beginPath();c.arc(0,0,R,0,7);c.clip();c.fillStyle='#e6c88e';c.fillRect(-R,-R,2*R,2*R);
  M.trabecle(c,[circ(0,0,R+4)],{seed:44,pitch:R*.23,open:.6,strut:.3,mid:'#b98448',mid2:'#94652f',deep:'#54301a',keep:p=>Math.hypot(p[0],p[1])>R*.78});
  let g=c.createRadialGradient(R*.2,R*.25,R*.6,0,0,R*1.02);g.addColorStop(0,'rgba(120,22,40,0)');g.addColorStop(1,'rgba(96,14,32,.82)');c.fillStyle=g;c.fillRect(-R,-R,2*R,2*R);
  const rf=q=>[G.tf([ovo(R*q)],{x:-R*.07,y:R*.05,rot:-18})[0]];
  M.hole(c,rf(.66),{color:'#d97a78',to:'#a8485a',depth:R*.03,rough:.2});
  M.cut(c,rf(.63),{color:'#fff8e4',to:'#ecd3a0',lift:R*.02,rough:.3,paint:q=>{[.44,.27].forEach((u,i)=>stroke(q,[...rf(u)[0],rf(u)[0][0]],R*.012,'#b98a4a',.16));const r=rng(3);for(let i=0;i<70;i++){const a=r()*TAU,d=R*(.2+r()*.34);q.fillStyle='rgba(150,104,50,.25)';q.beginPath();q.arc(-R*.07+Math.cos(a)*d,R*.05+Math.sin(a)*d*.9,R*.006,0,7);q.fill()}}});
  c.translate(-R*.05,R*.04);
  M.hole(c,[circ(0,0,R*.15,40)],{color:'#7a4a22',to:'#2a140a',depth:R*.06,rough:.2,lip:'rgba(255,250,230,.85)',paint:q=>{q.fillStyle='#b8501c';q.beginPath();q.arc(R*.02,R*.03,R*.115,0,7);q.fill();q.fillStyle='#f59a4d';q.beginPath();q.arc(R*.014,R*.022,R*.1,0,7);q.fill();q.fillStyle='rgba(255,236,206,.7)';q.beginPath();q.arc(-R*.012,0,R*.022,0,7);q.fill()}});
  if(fill)M.cut(c,[circ(0,0,R*.15,40)],{color:'#fffdf4',to:'#e9dcbc',lift:0,rough:.2,rim:1.2});
  g=c.createLinearGradient(-R,-R,R,R);g.addColorStop(0,'rgba(200,226,255,.2)');g.addColorStop(.3,'rgba(255,255,255,.05)');g.addColorStop(.36,'rgba(255,255,255,.16)');g.addColorStop(.44,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(6,14,44,.3)');c.setTransform(c.getTransform());c.translate(R*.05,-R*.04);c.fillStyle=g;c.fillRect(-R,-R,2*R,2*R);c.restore();
  for(const[w,q]of[[R*.13,'#2e3a56'],[R*.1,'#8fa0ba'],[R*.05,'#eef4fa'],[R*.012,'#ffffff']]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.arc(-w*.06,-w*.08,R+R*.05,0,7);c.stroke()}};
 const g4m=S.group({order:23.5});{const MX=560,MY=975,MR=250,TILT={sx:1,sy:.8,rot:-24},fe=sm([[150,430],[196,560],[176,720],[150,880],[172,1040],[214,1200],[206,1330],[176,1450]]);
  const fld=S.paper(G.rect(-140,430,1360,1010),{color:'#f3dcab',to:'#d2ac6c',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{const r=rng(27);
   for(let i=0;i<150;i++){c.fillStyle='rgba(138,92,42,.4)';c.beginPath();c.ellipse(180+r()*920,440+r()*990,1.6+r()*1.6,3+r()*3,.1,0,7);c.fill()}
   const WX=620,WY=965,win=G.blob(WX,WY,420,330,{seed:14,amp:.1,lobes:5});M.cut(c,G.tf(win,{x:WX*-.06,y:WY*-.06,s:1.06}),{color:'#fff4d6',to:'#ecd09a',lift:5,rough:1.5});
   ['#dc7f7a','#a83548','#5c1226','#1c0710'].forEach((q,i)=>{const k=1-i*.16;M.hole(c,G.tf(win,{x:WX*(1-k)+i*10,y:WY*(1-k)+i*8,s:k}),{color:q,to:mix(q,'ink',.25),depth:14,rough:2.4,lip:'rgba(255,220,204,.4)'})});
   M.cut(c,[[[-140,430],...fe,[-140,1450]]],{color:'#f2a596',to:'#d9796f',lift:12,rough:1.2,paint:flapPaint(fe)});shadeR(c,560,960,420,860,.62)}});
  const mir=free([MX-MR-60,MY-MR-60,1150,1460],c=>{const hx=MX+MR*.62,hy=MY+MR*.7;steelTube(c,[[hx+70,hy+56],[hx+250,hy+190],[1170,1500]],56);steelTube(c,[[hx-10,hy-6],[hx+90,hy+74]],34);c.save();c.translate(MX,MY);c.rotate(TILT.rot*RAD);c.scale(TILT.sx,TILT.sy);c.shadowColor='rgba(3,8,28,.6)';c.shadowBlur=26;c.shadowOffsetX=9;c.shadowOffsetY=16;c.fillStyle='#2e3a56';c.beginPath();c.arc(0,0,MR*1.1,0,7);c.fill();c.shadowColor='transparent';mirrorPaint(c,MR);c.restore()},{shadow:0,lift:0,tex:.14,res:1.25});
  const cpx=-MR*.05,cpy=MR*.04,cr=TILT.rot*RAD,cp=free([-50,-50,50,50],c=>{c.rotate(cr);c.scale(TILT.sx,TILT.sy);c.fillStyle='#6a4a22';c.beginPath();c.arc(0,0,MR*.168,0,7);c.fill();M.cut(c,[circ(0,0,MR*.15,40)],{color:'#ffffff',to:'#f1e8d2',lift:0,rough:.2,rim:1.3,paint:q=>{const r=rng(8);for(let i=0;i<40;i++){q.fillStyle=r()>.5?'rgba(150,118,70,.35)':'rgba(255,255,255,.7)';q.beginPath();q.arc(-36+r()*72,-36+r()*72,.8+r()*1.4,0,7);q.fill()}}})},{shadow:0,lift:0,res:2});cp.set(-1,{x:MX+(cpx*Math.cos(cr)*TILT.sx-cpy*Math.sin(cr)*TILT.sy),y:MY+(cpx*Math.sin(cr)*TILT.sx+cpy*Math.cos(cr)*TILT.sy)});
  const AX=420,AY=700,am=amalgam({res:2.6});am.set(-1,{x:AX,y:AY-46,s:2});
  const X=S.dyn((c,t)=>{const u=clamp((t-tAm-.2)/.18);if(u<=0)return;c.strokeStyle='#d8232f';c.lineWidth=20;c.lineCap='round';c.shadowColor='rgba(3,8,28,.6)';c.shadowBlur=10;c.shadowOffsetY=5;c.beginPath();c.moveTo(-62,-62);c.lineTo(-62+124*u,-62+124*u);c.stroke();if(u>=.5){const v=(u-.5)*2;c.beginPath();c.moveTo(62,-62);c.lineTo(62-124*v,-62+124*v);c.stroke()}c.shadowColor='transparent'},{});X.set(-1,{x:AX,y:AY});
  const mv=S.tag('microscope view',{size:38,color:'#0e1c44',ink:'enamel',x:330,y:1262,lift:12});
  g4m.add(fld,mir,cp,am,X,mv);
  g4m.show(tHi-.1).set(-1,{px:540,py:960}).from(tHi-.1,{a:0,s:1.35},.3,'out').to(tHi+.25,{s:1.04},tAm-tHi,'sine');S.sfx(tHi-.05,'slide',.8);mv.from(tHi+.35,{s:0},.3,'back');
  am.show(tAm-.12).from(tAm-.12,{x:'-=420',rot:-90},.3,'soft');X.show(tAm);S.sfx(tAm+.2,'snip',.7);cp.show(tAm+.5).from(tAm+.5,{s:0},.3,'back');S.sfx(tAm+.62,'thud',.8);am.to(b5-.32,{x:'-=560',rot:-120},.3,'in');X.hide(b5-.3);g4m.hide(b5+.42)}
 g4.hide(tHi+.4);

 // ================================================================== shot 5: the parts that changed, side by side, all lit the same
 const g5=S.group({order:24});g5.add(wall());rise(g5,b5-.14,.48);
 const tWh=S.at('b5','which'),tDid=S.at('b5','did'),tWk=S.at('b5','work'),TW5=190,TH5=520,Y5=900,A5=anat();
 // five tall crops of the same operated root end, each one close on the part that changed, that part alone edged in gold
 ['window','bevel','tip','microscope','filling'].forEach((nm,i)=>{const X=41+TW5/2+i*(TW5+12),Y=Y5,h=S.group({px:X,py:Y}),win=quad(X-TW5/2+7,Y-TH5/2+7,X+TW5/2-7,Y+TH5/2-7);
  h.add(S.paper(G.rrect(X-TW5/2,Y-TH5/2,TW5,TH5,14),{color:'#f0c863',to:'#a8701c',lift:18,thick:7,rough:0,plies:0,paint:c=>M.hole(c,[win],{color:'#1a2f66',to:'#0b1636',depth:6,rough:0})}));
  const P=[[X+52,Y+70,.66],[X,Y-10,.98],[X+4,Y-60,1.3],0,[X,Y-90,1.5]][i],gold=(c,p,w=7)=>{c.save();c.lineCap=c.lineJoin='round';c.shadowColor='rgba(3,8,28,.8)';c.shadowBlur=8;stroke(c,p,w+3,'#a8701c');c.shadowColor='transparent';stroke(c,p,w,'#ffd23f');stroke(c,p,w*.3,'#fff6cf');c.restore()},W=(k,p)=>p.map(([x,y])=>[P[0]+x*k,P[1]+y*k]);
  if(P){siteAt(h,{x0:P[0],y0:P[1],k:P[2],o:1,b:1,R:()=>X+TW5/2,seed:9+i,win});const k=P[2];
   if(i===0)h.add(S.dyn(c=>{c.save();c.beginPath();c.rect(win[0][0],win[0][1],TW5-14,TH5-14);c.clip();gold(c,W(k,A5.crypt(1)));c.restore()},{}));
   if(i===1)h.add(S.dyn(c=>gold(c,[[P[0]-88*k,P[1]+5*k],[P[0]+88*k,P[1]-5*k]],8),{}));
   if(i===2){const pp=free([-24,-8,24,126],c=>M.hole(c,'M-18 -1 L18 -1 L17.5 105 Q16 119 0 121 Q-16 119 -17.5 105Z',{color:'#6d3c1a',to:'#2c140a',depth:7,rough:.2}),{shadow:0,lift:0,res:2});pp.set(-1,{x:P[0],y:P[1]+2,s:k});const tp=[[0,104],[0,20],[-1,-30],[-8,-62],[-34,-86],[-90,-98],[-200,-112]],u=free([-110,-160,40,130],c=>{c.save();c.beginPath();c.rect(win[0][0]-P[0],-400,TW5-14,800);c.clip();const q=G.strip(tp,t=>lerp(13,34,t));M.cut(c,q,{color:'#ffd873',to:'#a86a14',lift:6,rough:0,rim:1.4,paint:z=>{stroke(z,tp.map(([x,y])=>[x-4,y-5]),4,'rgba(255,250,224,.85)')}});c.restore()},{lift:10,res:2});u.set(-1,{x:P[0],y:P[1]});for(let j=0;j<34;j++)u.to(b5+.1+j*.07,{x:P[0]+(j&1?2:-2)},.06,'sine');h.add(pp,u)}
   if(i===4){const q=creamPlug({res:2.4});q.set(-1,{x:P[0],y:P[1],s:k});h.add(q);h.add(S.dyn(c=>gold(c,[[-19,0],[-18.5,105],[-16,119],[0,122],[16,119],[18.5,105],[19,0],[-19,0]].map(([x,y])=>[P[0]+x*k,P[1]+y*k]),5),{}))}}
  else{const R=78,MY=Y-40;h.add(S.paper([win],{color:'#8e2236',to:'#2a0812',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,grainy:false,paint:c=>{['#c24a54','#8e2236','#4d0f20'].forEach((q,j)=>M.hole(c,G.blob(X,MY,150-j*26,230-j*40,{seed:5,amp:.08}),{color:q,to:mix(q,'ink',.25),depth:9,rough:1.6}));c.save();c.beginPath();c.rect(win[0][0],win[0][1],TW5-14,TH5-14);c.clip();steelTube(c,[[X+46,MY+56],[X+78,MY+150],[X+120,MY+330]],24);c.translate(X,MY);c.rotate(-.42);c.scale(1,.82);mirrorPaint(c,R);c.strokeStyle='#ffd23f';c.lineWidth=5;c.beginPath();c.arc(0,0,R*1.13,0,7);c.stroke();c.restore()}}))}
  h.add(S.dyn(c=>{c.fillStyle='rgba(10,20,52,.88)';c.beginPath();c.roundRect(X-TW5/2+7,Y+TH5/2-62,TW5-14,55,[0,0,8,8]);c.fill();c.fillStyle=PAL.enamel;c.font=font(30,700);c.textAlign='center';c.fillText(nm,X,Y+TH5/2-25);c.textAlign='left'},{}));
  const lit=S.dyn((c,t)=>{const a=(tDid-tWh)/5,u=clamp((t-tWh-i*a+.06)/.08)*(1-clamp((t-tWh-(i+1)*a+.02)/.1)),v=clamp((t-tDid)/.2),q=Math.max(u,v);if(q<=0)return;c.globalAlpha=q;c.strokeStyle='#fff3c0';c.lineWidth=10;c.shadowColor='#ffd566';c.shadowBlur=26;c.beginPath();c.roundRect(X-TW5/2+3,Y-TH5/2+3,TW5-6,TH5-6,12);c.stroke();c.shadowColor='transparent';c.globalAlpha=1},{});h.add(lit);g5.add(h);
  h.to(tWh+i*(tDid-tWh)/5,{s:1.03},.1,'out').to(tWh+i*(tDid-tWh)/5+.1,{s:1},.3,'spring');h.to(tDid,{s:1.02},.12,'out').to(tDid+.12,{s:1},.35,'spring');S.sfx(tWh+i*.1,'tick',.4)});
 {const q=num('?',540,1246,180,'#ffd566',GOLDN);g5.add(q);q.from(tWh-.05,{s:0,a:0},.4,'back').to(tWk,{s:1.16},.14,'out').to(tWk+.14,{s:1},.5,'spring');S.sfx(tWk,'thud',.6)}
 g5.hide(b6+.42);

 // ================================================================== shot 6: one clinic's 88 teeth on film. 43 old way, 45 microsurgery, the same cement in both
 const fo=CELL('old',false,true),foG=CELL('old',true,true),fn=CELL('new',false,true),fnG=CELL('new',true,true),b7=B.b7.t0,tCl=S.at('b6','clinic')-.2,tSa=S.at('b6','same'),tFi=S.at('b6','filling'),tFa=S.at('b6','far'),tHe=S.at('b6','healed'),tMs=S.at('b6','microsurgery');
 const s6=bands(25,b6-.14,{top:660,fh:210,a:{name:'old way',val:'44%',n:43,heal:19,cols:15,rows:3,bad:fo,good:foG,t0:b6-1,dt:.2,tH:tFa,dH:.7,tN:tHe-.05},b:{name:'microsurgery',val:'91%',n:45,heal:41,cols:15,rows:3,bad:fn,good:fnG,t0:b6-1,dt:.2,tH:tFa+.1,dH:1.1,tN:tMs}});
 key(s6.g,330,s6.yk,fo,foG,b6+.3,'not healed','healed');const p88=navyPill('88 teeth, one clinic',830,s6.yk,{size:32});s6.g.add(p88);pop(p88,S.at('b6','chart'));s6.g.hide(b7+.42);
 const s6c=pair(26,irm,{y:960});rise(s6c.g,tCl-.12,.42);s6c.g.to(tFa-.32,{y:940},.36,'in').hide(tFa+.1);S.sfx(tFa-.3,'whoosh',.5);
 {const{a,b,Y1,k1}=s6c;for(const[n,o]of[[a,0],[b,1]]){const y=Y1+cutAt(o,0)*k1;n.k.y=[{t:-1e9,d:0,a:y-160,b:y-160,e:E.lin}];n.from(tSa-.2,{a:0,s:.6},.2,'out').to(tSa-.02,{y},.32,'in').to(tSa+.3,{s:k1*1.1},.08,'out').to(tSa+.38,{s:k1},.28,'spring')}S.sfx(tSa+.28,'thud',.9);
  const q=navyPill('IRM in both',540,1100,{size:42});s6c.g.add(q);pop(q,tFi-.02)}

 // ================================================================== shot 7: two identical root ends, two different tips, between the two counts of the 290 patients of the trial
 const b8=B.b8.t0,tBu=S.at('b7','bur'),tUs=S.at('b7','ultrasonic'),tGp=S.at('b7','gap'),tJm=S.at('b7','just'),tOn=S.at('b7','only'),K7=2.1,XA=300,XB=780,YC=985;;
 const g7=S.group({order:27}),tCh=S.at('b7','changed'),L7=S.group({}),R7=S.group({});g7.add(wall(),L7,R7);
 {const back=x=>S.paper(G.rect(x,440,540,990),{color:'#1a2f66',to:'#0b1636',lift:20,thick:6,rough:0,plies:0,rim:0});L7.add(back(0));R7.add(back(540));
  siteTall(L7,{x0:XA,y0:YC,k:K7,o:1,b:1,R:()=>540,seed:23,win:quad(-60,440,540,1430)});siteTall(R7,{x0:XB,y0:YC,k:K7,d:-1,o:1,b:1,R:()=>540,seed:23,win:quad(540,440,1140,1430)});L7.add(edge(537));R7.add(edge(543))}
 // what each tip leaves behind: a wide round pit off the canal's axis, a slim one in line with it
 const pitA=free([-70,-8,74,100],c=>{M.hole(c,'M-50 -1 L52 -1 C66 36 50 84 6 88 C-40 88 -62 40 -50 -1Z',{color:'#9c6430',to:'#3c1c0c',depth:9,rough:.6,lip:'rgba(255,248,224,.9)',paint:q=>{for(let i=0;i<4;i++)M.lines(q,[sm([[-44+i*6,10+i*13],[4,30+i*14],[50-i*5,10+i*13]])],{color:'#ffd9a0',w:1.2,a:.3})}})},{shadow:0,lift:0,res:2.4}),pitB=free([-24,-8,24,126],c=>M.hole(c,'M-18 -1 L18 -1 L17.5 105 Q16 119 0 121 Q-16 119 -17.5 105Z',{color:'#8a5528',to:'#2e150a',depth:7,rough:.2,lip:'rgba(255,248,224,.9)'}),{shadow:0,lift:0,res:2.4});
 pitA.set(-1,{x:XA,y:YC+2,s:K7,a:0}).to(tBu+.4,{a:1},.2);pitB.set(-1,{x:XB,y:YC+2,s:K7,a:0}).to(tUs+.4,{a:1},.2);pitB.py=-1;pitB.to(tUs+.4,{sy:.2*K7},.01).to(tUs+.42,{sy:K7},.5,'out');L7.add(pitA);R7.add(pitB);
 // the bur turns: its flutes are drawn live
 const BR=78,burS=free([-100,-900,100,10],c=>{steelTube(c,[[0,-900],[0,-BR*3.3]],BR*.98);M.cut(c,G.rrect(-BR*.66,-BR*4.1,BR*1.32,BR*.5,8),{color:'#d8b25a',to:'#8a5f1c',lift:6,rough:.1,paint:q=>M.foil(q,-BR,-BR*4.2,BR*2,BR,{a:.6,angle:6})});M.cut(c,[[[-BR*.49,-BR*3.4],[BR*.49,-BR*3.4],[BR*.27,-BR*.7],[-BR*.27,-BR*.7]]],{color:'#eef3f9',to:'#5d6c88',lift:6,rough:.1,paint:q=>{const g=q.createLinearGradient(-BR*.5,0,BR*.5,0);g.addColorStop(0,'rgba(20,30,56,.45)');g.addColorStop(.3,'rgba(255,255,255,.75)');g.addColorStop(.6,'rgba(60,76,108,.15)');g.addColorStop(1,'rgba(14,20,44,.6)');q.fillStyle=g;q.fillRect(-BR,-BR*3.4,2*BR,BR*3)}})},{tex:.12,lift:30});
 const burH=S.dyn((c,t)=>{const R=BR,sp=(clamp(t-tBu,0,9))*1.9,g=c.createRadialGradient(-R*.35,-R*.4,R*.06,0,0,R*1.04);g.addColorStop(0,'#ffffff');g.addColorStop(.28,'#d3dde9');g.addColorStop(.68,'#7787a2');g.addColorStop(1,'#222c46');c.save();c.shadowColor='rgba(3,8,28,.6)';c.shadowBlur=22;c.shadowOffsetX=8;c.shadowOffsetY=14;c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.restore();c.save();c.beginPath();c.arc(0,0,R-1,0,7);c.clip();c.lineCap='round';for(let i=0;i<8;i++){const l0=(i/8+sp*.5)*TAU,run=[];for(let j=0;j<=26;j++){const f=(j/26-.5)*Math.PI*.98,l=l0+f*.62,vis=Math.cos(l);run.push([R*Math.cos(f)*Math.sin(l),R*Math.sin(f),vis])}const seg=(dx,wd,cl)=>{c.strokeStyle=cl;for(let j=1;j<run.length;j++){const a=run[j-1],b=run[j];if(a[2]<.02||b[2]<.02)continue;const f=(j/26-.5)*Math.PI*.98;c.lineWidth=wd*Math.max(.18,b[2]*Math.cos(f))+1;c.beginPath();c.moveTo(a[0]+dx*b[2],a[1]);c.lineTo(b[0]+dx*b[2],b[1]);c.stroke()}};seg(0,R*.26,'#1d2946');seg(-R*.045,R*.12,'#56678a');seg(R*.13,R*.055,'rgba(255,255,255,.95)')}const v=c.createRadialGradient(-R*.3,-R*.35,R*.3,0,0,R);v.addColorStop(0,'rgba(10,16,34,0)');v.addColorStop(1,'rgba(10,16,34,.6)');c.fillStyle=v;c.fillRect(-R,-R,2*R,2*R);c.restore()},{});
 const bur7=S.group({});bur7.add(burS,burH);const BH=[XA-150,YC-150],BW=[XA+8,YC+96];bur7.set(-1,{x:BH[0],y:BH[1],rot:-42});g7.add(bur7);
 const us7=usTip(2.4,{});const us7g=S.group({});us7g.add(us7);us7.set(-1,{sx:-1});us7g.set(-1,{x:XB,y:YC-46});g7.add(us7g);
 // both hover at the bone window first, then each one goes to work on its own word
 bur7.to(tOn+.1,{x:BH[0]-12,y:BH[1]-14},.12,'out').to(tOn+.22,{x:BH[0],y:BH[1]},.3,'spring').to(tBu,{x:BW[0],y:BW[1]},.42,'io');for(let i=0;i<26;i++){const t=tBu+.44+i*.07;if(t<tGp-.2)bur7.to(t,{x:BW[0]+(i&1?-3:3),y:BW[1]+(i&1?2:-2)},.06,'sine')}
 us7g.to(tOn+.1,{y:YC-62},.12,'out').to(tOn+.22,{y:YC-46},.3,'spring').to(tUs,{y:YC+250},.5,'io');
 for(let i=0;i<34;i++){const t=tUs+.5+i*.05;if(t<tGp-.2)us7g.to(t,{x:XB+(i&1?-4:4)},.045,'sine')}S.sfx(tBu+.36,'tap',.7);S.sfx(tUs+.4,'tick',.9);S.sfx(tOn,'tick',.7);
 // chips from the bur, ripples from the ultrasonic tip
 const chips=S.dyn((c,t)=>{const u=t-(tBu+.4);if(u<0)return;const r=rng(9);for(let i=0;i<34;i++){const t0=r()*1.1,a=-Math.PI*(.12+.76*r()),v=190+r()*260,q=3+r()*7,ph=(u-t0)%1.1;if(u<t0||t>tGp-.1+ph*.2)continue;const sd=i&1?1:-1,x=sd*(66+Math.abs(Math.cos(a))*v*ph),y=-6+Math.sin(a)*v*.8*ph+620*ph*ph;c.save();c.translate(x,y);c.rotate(ph*9+i);c.fillStyle=i%3?'#fbe7bb':'#e2b877';c.globalAlpha=clamp((1.1-ph)*3);c.beginPath();c.moveTo(-q,-q*.6);c.lineTo(q,-q*.4);c.lineTo(q*.5,q*.7);c.closePath();c.fill();c.restore()}},{z:34}).set(-1,{x:XA,y:YC});
 const rip=S.dyn((c,t)=>{const u=t-(tUs+.45);if(u<0||t>tGp)return;const r=rng(14);for(let i=0;i<60;i++){const t0=r()*.7,a=-Math.PI*(.08+.84*r()),v=150+r()*300,ph=((u-t0)%.7+.7)%.7/.7,q=2+r()*3.4;if(u<t0)continue;c.globalAlpha=clamp((1-ph)*2.2);c.fillStyle=i%3?'#d8ecff':'#ffffff';c.beginPath();c.arc(Math.cos(a)*v*ph,-20+Math.sin(a)*v*ph+180*ph*ph,q,0,7);c.fill()}c.globalAlpha=1;c.lineCap='round';for(let i=0;i<2;i++){const q=(u*2.2+i/2)%1;c.strokeStyle=`rgba(255,240,180,${(1-q)*.9})`;c.lineWidth=6*(1-q)+2;for(const d of[-1,1]){c.beginPath();c.arc(0,-30,60+q*90,d>0?-.5:Math.PI-.5,d>0?.5:Math.PI+.5);c.stroke()}}},{z:34}).set(-1,{x:XB,y:YC});g7.add(chips,rip);
 const tag7=[S.tag('bur',{size:46,color:'#dfe7f2',ink:'#1b2745',x:XA,y:1250,lift:16}),S.tag('ultrasonic',{size:46,color:'gold',x:XB,y:1250,lift:16})];tag7[0].from(tBu,{s:0},.35,'back');tag7[1].from(tUs,{s:0},.35,'back');g7.add(...tag7);
 g7.show(tCh-.16).set(-1,{y:900}).to(tCh-.16,{y:0},.44,'out');S.sfx(tCh-.16,'slide',.7);
 {const uB=CELL('bur',false),uG=CELL('bur',true),vB=CELL('us',false),vG=CELL('us',true),tG=tGp-.18,tSm=S.at('b7','smaller'),tSg=S.at('b7','significance');
  const s7=bands(26.5,b7-.14,{top:660,fh:210,pw:352,size:92,a:{name:'bur',val:'70.9%',n:141,heal:100,cols:30,rows:5,bad:uB,good:uG,t0:b7-1,dt:.2,tH:tG+.3,dH:.55,tN:tSm-.1},b:{name:'ultrasonic',val:'80.5%',n:149,heal:120,cols:30,rows:5,bad:vB,good:vG,t0:b7-1,dt:.2,tH:tG+.36,dH:.6,tN:tSm+.06}});
  const pt=navyPill('290 patients',900,s7.yk,{size:34});s7.g.add(pt);pop(pt,S.at('b7','trial'));const ns=S.tag('P = .056, not significant',{size:40,color:'#fdf1d4',ink:'#22160c',x:400,y:s7.yk,lift:14});s7.g.add(ns);pop(ns,tJm-.05,'thud');ns.to(tSg,{s:1.08},.1,'out').to(tSg+.1,{s:1},.4,'spring');
  g7.to(tG-.16,{y:940},.38,'in').hide(tG+.24);S.sfx(tG-.14,'whoosh',.5);s7.g.hide(b8+.42)}

 // ================================================================== shot 8: recall films, then the two groups of studies. Each tooth stands for 10%
 const b9=B.b9.t0,tYr=S.at('b8','may'),tMe=S.at('b8','meta-analysis'),tLo=S.at('b8','lower'),tMu=S.at('b8','success'),t80=S.at('b8','80%'),t5=S.at('b8','five');
 const g8=S.group({order:28});{g8.add(wall(c=>{field(c,70,634,940,632,22)}));rise(g8,b8-.14,.48);
  // one recall film of a healed microsurgery tooth: whole incisor, root up, neighbours either side. It does not change
  const FX=90,FY=650,FW=900,FH=524,YI=1150,YC=950,YA=703,YR=760;
  const film=S.paper(G.rrect(FX,FY,FW,FH,16),{color:'#0a1530',to:'#060d22',lift:12,thick:4,rough:0,rim:0,plies:0,grainy:false,paint:c=>{const half=[[0,YI],[40,YI],[66,YI-5],[76,1112],[77,1066],[70,1004],[57,YC],[50,890],[40,812],[28,744],[13,710],[0,YA]],tooth=(cx,q=0)=>[G.smooth([...half.map(([x,y])=>[cx+x+(x?q:0),y-(y<YC?q*.6:0)]),...half.slice(1,-1).reverse().map(([x,y])=>[cx-x-q,y-(y<YC?q*.6:0)])],true)[0]];
   const XS=[190,365,540,715,890],crest=sm([[FX-10,938],...XS.flatMap(x=>[[x-86,926],[x-64,962],[x+64,962],[x+86,926]]),[FX+FW+10,938]]),bone=[[[FX-10,FY-10],[FX+FW+10,FY-10],...crest.slice().reverse()]];
   c.fillStyle='#0b1836';c.fillRect(FX,FY,FW,FH);M.cut(c,bone,{color:'#5a86c8',to:'#44709f',lift:0,rough:0,paint:q=>{M.trabecle(q,bone,{seed:61,pitch:44,open:.86,strut:.26,mid:'#2e5796',mid2:'#22467f',deep:'#122a58',keep:([x,y])=>y<918&&!(Math.hypot(x-540,y-712)<104)});
    // where the bone window was: the same bone, a finer weave
    const hb=G.blob(540,712,96,84,{seed:6,amp:.06});M.trabecle(q,hb,{seed:83,pitch:27,open:.8,strut:.3,mid:'#2e5796',mid2:'#22467f',deep:'#122a58'})}});
   XS.forEach((x,i)=>{const op=i===2,cy=op?YR:FY-20;for(const[q,col]of[[13,'#a9c6f2'],[7,'#0a1632']]){c.save();c.beginPath();c.rect(x-100,cy-q,200,YC-8-cy+q);c.clip();M.cut(c,tooth(x,q),{color:col,to:col,lift:0,rough:0});c.restore()}
    c.save();c.beginPath();c.rect(x-100,cy,200,600);c.clip();M.cut(c,tooth(x),{color:'#a4bce8',to:'#93aee0',lift:0,rough:0,paint:q=>{
     // enamel cap: bright shell, thick at the incisal edge
     q.save();q.beginPath();q.rect(x-100,YC+4,200,300);q.clip();q.strokeStyle='#f2f7ff';q.lineWidth=20;q.lineJoin='round';q.beginPath();tooth(x)[0].forEach((p,j)=>j?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath();q.stroke();q.fillStyle='#f2f7ff';q.fillRect(x-80,YI-46,160,50);q.restore();
     const g=q.createLinearGradient(x-56,0,x+56,0);g.addColorStop(0,'rgba(236,244,255,.55)');g.addColorStop(.2,'rgba(236,244,255,0)');g.addColorStop(.8,'rgba(236,244,255,0)');g.addColorStop(1,'rgba(236,244,255,.55)');q.fillStyle=g;q.fillRect(x-90,FY,180,YC-FY);
     if(op){q.fillStyle='#f6f9ff';q.beginPath();q.moveTo(x-9,YR+50);q.lineTo(x+9,YR+50);q.lineTo(x+12,1000);q.quadraticCurveTo(x+30,1034,x+24,1082);q.lineTo(x-24,1082);q.quadraticCurveTo(x-30,1034,x-12,1000);q.closePath();q.fill();q.fillStyle='#ffffff';q.shadowColor='#ffffff';q.shadowBlur=12;q.fillRect(x-12,YR,24,57);q.shadowBlur=0;q.strokeStyle='rgba(110,140,196,.9)';q.lineWidth=1.5;q.strokeRect(x-12,YR+.5,24,57)}
     else{q.fillStyle='#6f90cc';q.beginPath();q.moveTo(x-2,YA+16);q.lineTo(x+2,YA+16);q.lineTo(x+11,1000);q.quadraticCurveTo(x+22,1036,x+15,1068);q.lineTo(x-15,1068);q.quadraticCurveTo(x-22,1036,x-11,1000);q.closePath();q.fill()}}});c.restore()});
   const v=c.createRadialGradient(540,900,260,540,900,640);v.addColorStop(0,'rgba(4,10,30,0)');v.addColorStop(1,'rgba(4,10,30,.55)');c.fillStyle=v;c.fillRect(FX,FY,FW,FH);const hi=c.createLinearGradient(FX,FY,FX+FW,FY+FH);hi.addColorStop(0,'rgba(190,220,255,.12)');hi.addColorStop(.4,'rgba(190,220,255,0)');c.fillStyle=hi;c.fillRect(FX,FY,FW,FH);c.save();c.globalCompositeOperation='color';c.fillStyle='#3f6fc0';c.fillRect(FX,FY,FW,FH);c.restore();c.fillStyle='#c9dcff';c.beginPath();c.arc(FX+34,FY+34,9,0,7);c.fill()}});g8.add(film);
  const lab=S.dyn((c,t)=>{const n=clamp(Math.floor((t-tYr)/.3),-1,4);c.textAlign='center';for(let k=0;k<5;k++){const on=k<=n,X=110+k*174,u=clamp((t-tYr-k*.3)/.18),up=on?-6*Math.sin(u*Math.PI):0;c.save();c.shadowColor='rgba(3,8,28,.6)';c.shadowBlur=8;c.shadowOffsetY=4;c.fillStyle=on?'#ffd566':'#1a2f66';c.strokeStyle='#f0c863';c.lineWidth=4;c.beginPath();c.roundRect(X,1188+up,164,62,[4,4,14,14]);c.fill();c.restore();c.beginPath();c.roundRect(X,1188+up,164,62,[4,4,14,14]);c.stroke();c.fillStyle=on?'#1b2745':PAL.enamel;c.font=font(36,800);c.fillText(k===4?'year 5+':'year '+(k+1),X+82,1232+up)}c.textAlign='left'},{});g8.add(lab);for(let k=0;k<5;k++)S.sfx(tYr+k*.3,'tick',.6);g8.hide(tMe+.35)}
 const TB=TALL(false),TG=TALL(true),s8=duo(29,tMe-.2,{top:668,h:452,ny:1224,size:114,a:{name:'under 5 years',val:'90%',n:10,heal:9,cols:5,cw:94,ch:202,y:703,m:.97,bad:TB,good:TG,t0:tMe-1.2,dt:.2,tH:tLo-.1,dH:.7,tN:tMu-.05},b:{name:'5 years or more',val:'80%',n:10,heal:8,cols:5,cw:94,ch:202,y:703,m:.97,bad:TB,good:TG,t0:tMe-1.2,dt:.2,tH:tMu+.1,dH:.6,tN:t80}});
 s8.b.p.to(t5-.04,{s:1.16},.14,'out').to(t5+.1,{s:1},.45,'spring');S.sfx(t5,'tap',.6);
 key(s8.g,540,1304,TB,TG,tMe+.5,'failure','success');const p10=navyPill('1 tooth = 10%',540,1184,{size:28});s8.g.add(p10);pop(p10,tMe+.6);s8.g.hide(b9+.42);

 // ================================================================== shot 9: the healed microsurgery tooth, and what to tell the patient
 const tBe=S.at('b9','better'),tStl=S.at('b9','still'),tBut=S.at('b9','tell'),t9=S.at('b9','94%'),tEa=S.at('b9','early'),tSel=S.at('b9','selected'),tLi=S.at('b9','lifetime'),X9=176,YC9=806,PX=384;
 const g9=S.group({order:30});g9.show(b9-.3).set(-1,{y:900}).to(b9-.3,{y:0},.5,'io');
 // the microsurgery tooth from the front: resected root end in real bone, neighbours' roots either side
 const hw9=y=>lerp(52,88,clamp((y-YC9)/660)),rootP=(q=0)=>[[...ys(y=>X9-hw9(y)-q,1470,YC9-q),...ys(y=>X9+hw9(y)+q,YC9-q,1470)]],nbP=(cx,q=0)=>{const h=y=>lerp(8,90,Math.pow(clamp((y-676)/800),.62))+q;return[G.smooth([...ys(y=>cx-h(y),1470,676-q*.7,40),...ys(y=>cx+h(y),676-q*.7,1470,40)],false)[0]]};
 const panel9=S.paper(G.rect(-140,430,PX+146,1010),{color:'#efd39c',to:'#cfa462',lift:0,shadow:0,thick:0,rough:0,rim:0,plies:0,paint:c=>{const R=G.rect(-140,430,PX+146,1010),nbs=[-44,404],dn=([x,y])=>Math.min(Math.abs(x-X9)-hw9(Math.max(y,YC9))+(y<YC9?(YC9-y)*1.2:0),...nbs.map(n=>Math.abs(x-n)-lerp(8,90,Math.pow(clamp((y-676)/800),.62))+(y<676?(676-y)*1.2:0)));
   M.trabecle(c,R,{seed:5,pitch:50,open:.97,strut:.2,mid:'#b98448',mid2:'#94652f',deep:'#54301a',keep:p=>dn(p)>25});
   const soc=(P,main)=>{M.cut(c,P(21),{color:'#fdf0cf',to:'#e4c388',lift:5,rough:.8});M.hole(c,P(12),{color:'#d98a78',to:'#b0584e',depth:5,rough:.2});M.cut(c,P(0),{color:'#fbe7bb',to:'#e4bd7c',lift:4,rough:.4})};
   for(const n of nbs){soc(q=>nbP(n,q));inside(c,nbP(n),()=>{M.hole(c,nbP(n,-18),{color:'#f0cd8e',to:'#d6a560',depth:6,rough:.6,lip:'rgba(255,246,216,.7)'});M.hole(c,nbP(n,-36),{color:'#deb06a',to:'#b98142',depth:6,rough:.6,lip:'rgba(255,240,205,.6)'})})}
   soc(rootP);inside(c,rootP(),()=>{M.hole(c,rootP(-16),{color:'#f0cd8e',to:'#d6a560',depth:6,rough:.6,lip:'rgba(255,246,216,.7)'});M.hole(c,rootP(-33),{color:'#deb06a',to:'#b98142',depth:6,rough:.6,lip:'rgba(255,240,205,.6)'});
    const cw=y=>lerp(9,15,clamp((y-YC9)/660)),can=(q,top)=>[[...ys(y=>X9-cw(y)-q,1470,top),...ys(y=>X9+cw(y)+q,top,1470)]];M.cut(c,can(6,YC9+8),{color:'#fff0cf',to:'#eacb93',lift:3,rough:.3});M.hole(c,can(0,YC9+4),{color:'#f59a4d',to:'#c8602a',depth:5,rough:.3,lip:'rgba(255,238,210,.75)'});
    M.cut(c,[[[X9-70,YC9-4],[X9+70,YC9-4],[X9+70,YC9+12],[X9-70,YC9+12]]],{color:'#fffaf0',to:'#f6e2b8',lift:3,rough:.4});
    M.cut(c,[[[X9-16,YC9],[X9+16,YC9],[X9+15.5,YC9+72],[X9+11,YC9+82],[X9-11,YC9+82],[X9-15.5,YC9+72]]],{color:'#fffdf4',to:'#e9dcbc',lift:0,rough:.3,rim:1.3})});
   const v=c.createLinearGradient(0,1230,0,1420);v.addColorStop(0,'rgba(12,16,44,0)');v.addColorStop(1,'rgba(12,16,44,.62)');c.fillStyle=v;c.fillRect(-140,1200,PX+146,260);shadeR(c,X9,790,330,820,.5)}});
 g9.add(panel9);
 // the bone window of the operation: a blood-dark hole that closes from its walls, leaving ordinary bone
 const crypt9=free([X9-150,640,X9+150,YC9],c=>{c.save();c.beginPath();c.rect(X9-160,630,320,YC9-6-630);c.clip();['#e2867f','#c24a54','#8e2236','#4d0f20','#14050b'].forEach((q,i)=>{const k=1-i*.19;M.hole(c,G.tf(G.blob(X9,722,128,104,{seed:6,amp:.07}),{x:X9*(1-k)+i*3,y:722*(1-k)+i*4,s:k}),{color:q,to:mix(q,'ink',.25),depth:i?12:9,rough:i?2:1,lip:'rgba(255,214,200,.45)'})});c.restore()},{shadow:0,lift:0,res:1.5});crypt9.px=X9;crypt9.py=716;g9.add(crypt9);
 crypt9.to(tBe-.1,{s:.62},.42,'io').to(tBe+.36,{s:.02},.62,'io').hide(tBe+1);S.sfx(tBe-.05,'slide',.5);S.sfx(tBe+.86,'pop',.7);
 const PANEL=(o={})=>S.paper(G.rect(PX,430,900,1010),{color:'#25488f',to:'#0c1a3e',lift:24,thick:8,rough:0,rim:0,plies:0,paint:c=>{const g=c.createRadialGradient(720,900,40,720,900,560);g.addColorStop(0,'rgba(130,172,246,.34)');g.addColorStop(1,'rgba(4,9,30,.45)');c.fillStyle=g;c.fillRect(PX,430,900,1010);M.cut(c,G.rect(PX,430,12,1010),{color:'#f3cf74',to:'#a8701c',lift:5,rough:0})},...o});
 // first the old way beside it. It leaves on 'still', before the window has closed
 const o9=S.group({});o9.add(PANEL());siteAt(o9,{x0:770,y0:970,k:.98,o:0,b:0,R:()=>1140,seed:5,win:quad(PX+12,440,1140,1430)});{const a=amalgam();a.set(-1,{x:770,y:970+cutAt(0,0)*.98,rot:cutRot(0),s:.98});o9.add(a)}
 const po=pill('old way',770,1262,false),pm=pill('microsurgery',X9+8,1262,true,{size:38});o9.add(po);g9.add(o9,pm);pm.to(tBe,{s:1.12},.14,'out').to(tBe+.14,{s:1},.45,'spring');
 const wm=S.glow({x:X9,y:760,r:300,color:'#ffd58a',a:0});wm.to(tBe,{a:.45},.5,'soft').to(tBut,{a:.18},.6);g9.add(wm);
 // then the resident shows the patient the recall film
 const c9=S.group({}),PS=.95,WY=1358;c9.add(PANEL());const pat=K.person(S,{role:'patient',skin:'tan',hair:'short',hairColor:'grey',mood:'calm',pose:'rest',x:548,y:WY,s:PS}),res=K.person(S,{role:'resident',skin:'brown',hair:'bun',hairColor:'black',mood:'calm',pose:'open',x:916,y:WY,s:PS});c9.add(pat,res);
 {const P=res.parts;for(const[n,k,v]of[[P.armR,'rot',-8],[P.armR.fore,'rot',62],[P.armL,'rot',24],[P.armL.fore,'rot',118],[P.head,'rot',-7],[P.back,'rot',-7],[pat.parts.head,'rot',8],[pat.parts.back,'rot',8]])n.k[k]=[{t:-1e9,d:0,a:v,b:v,e:q=>q}]}
 const fim=TILE('new',true,{film:true}),rf=free([-80,-112,80,112],c=>{M.cut(c,G.rrect(-74,-106,148,212,10),{color:'#fbf4e2',to:'#d9cfb8',lift:0,rough:.3});c.drawImage(fim,-62,-93,124,186);c.strokeStyle='#14265a';c.lineWidth=3;c.strokeRect(-62,-93,124,186)},{lift:14,res:2});rf.set(-1,{x:744,y:1040,rot:-7,s:1.12});c9.add(rf);
 const desk=S.paper(G.rect(PX+12,1292,900,160),{color:'#1c3676',to:'#0b1636',lift:14,thick:6,rough:0,rim:0,plies:0,paint:c=>M.cut(c,G.rect(PX+12,1292,900,9),{color:'#f3cf74',to:'#a8701c',lift:3,rough:0})});c9.add(desk);
 c9.set(-1,{x:780}).show(tStl-.12).to(tStl-.12,{x:0},.5,'out');S.sfx(tStl-.1,'slide',.7);o9.hide(tStl+.42);res.nod(tBut+.1,5,.5);pat.nod(tSel+.3,6,.5);rf.to(tBut,{y:1024,rot:-3,s:1.2},.3,'back').to(tLi,{rot:-6,s:1.12},.5,'soft');
 const n94=num('94%',548,690,124,'#ffd566',GOLDN),lx=880,e1=S.tag('early result',{size:36,color:'#fdf1d4',ink:'#22160c',x:lx,y:644,lift:12}),e2=S.tag('selected cases',{size:36,color:'#fdf1d4',ink:'#22160c',x:lx,y:700,lift:12});
 land(n94,t9);pop(e1,tEa-.05,'thud');pop(e2,tSel-.05,'thud');c9.add(n94,e1,e2);
 const lf=S.group({px:lx,py:756});lf.add(S.tag('not for life',{size:36,color:'#a8202c',ink:'#fff4e0',x:lx,y:756,lift:12}));pop(lf,S.at('b9','not')-.03,'thud');c9.add(lf);g9.add(c9);
};
