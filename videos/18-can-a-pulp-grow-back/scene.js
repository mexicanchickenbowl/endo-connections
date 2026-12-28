// 18 Can a pulp grow back? Hero: one immature lower premolar. Red pulp dies, the canal is later found full of patchwork.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const B=S.B,at=(b,w,n=0)=>S.at(b,w,n)-.1,svg=G.svg;
 S.world('house');{const k=S.nodes.length;S.dust({n:14});S.nodes.slice(k).forEach(q=>q.o.order=2)} // specks stay behind the art

 // ------------------------------------------------------------------ shapes, in tooth coordinates
 const PM={ // immature lower second premolar: thin walls, canal flaring to an open end at y 200
  out:'M-74 -60 C-100 -110 -126 -160 -120 -216 C-114 -266 -88 -300 -50 -306 C-26 -308 -14 -286 2 -276 C20 -290 40 -302 62 -296 C100 -284 122 -250 120 -206 C118 -150 92 -108 74 -60 C84 0 88 90 82 186 Q80 202 66 200 L-66 200 Q-80 202 -82 186 C-88 90 -84 0 -74 -60Z',
  dent:'M-66 -56 C-86 -104 -99 -146 -96 -196 C-92 -238 -74 -264 -52 -269 C-32 -270 -16 -248 2 -240 C20 -250 40 -264 58 -259 C82 -250 99 -228 96 -192 C94 -144 84 -102 66 -56 C75 0 79 90 74 186 Q73 197 62 197 L-62 197 Q-73 197 -74 186 C-79 90 -75 0 -66 -56Z',
  can:'M-40 -112 C-62 -146 -64 -186 -50 -214 C-36 -198 -18 -190 0 -190 C18 -190 36 -198 50 -214 C64 -186 62 -146 40 -112 C38 -30 44 80 60 206 L-60 206 C-44 80 -38 -30 -40 -112Z',
  acc:'M-26 -287 C-15 -283 -6 -276 2 -272 C10 -277 20 -284 29 -288 L31 -180 L-29 -180Z',
  plug:'M-26 -289 C-15 -285 -6 -277 2 -273 C10 -278 20 -286 29 -290 L31 -196 C38 -201 45 -206 50 -214 C64 -186 62 -146 40 -112 L39 -86 L-39 -86 L-40 -112 C-62 -146 -64 -186 -50 -214 C-45 -206 -38 -201 -28 -196Z',
  y0:-88,y1:205,w:82,cej:-58};
 const IN={ // immature upper central incisor, drawn crown up and hung upside down
  out:'M-64 -40 C-82 -100 -104 -190 -106 -276 C-106 -302 -94 -312 -70 -315 C-24 -321 26 -321 72 -315 C96 -312 106 -302 106 -276 C104 -190 82 -100 64 -40 C74 30 74 100 68 158 Q66 171 54 169 L-54 169 Q-66 171 -68 158 C-74 100 -74 30 -64 -40Z',
  dent:'M-57 -38 C-72 -96 -87 -170 -88 -246 C-60 -274 60 -274 88 -246 C87 -170 72 -96 57 -38 C66 30 67 100 61 156 Q60 166 52 166 L-52 166 Q-60 166 -61 156 C-67 100 -66 30 -57 -38Z',
  can:'M-32 -84 C-40 -118 -48 -156 -50 -196 C-36 -184 -14 -190 0 -194 C14 -190 36 -184 50 -196 C48 -156 40 -118 32 -84 C31 0 37 90 49 174 L-49 174 C-37 90 -31 0 -32 -84Z',
  acc:'M0 0Z',
  plug:'M-32 -84 C-40 -118 -48 -156 -50 -196 C-36 -184 -14 -190 0 -194 C14 -190 36 -184 50 -196 C48 -156 40 -118 32 -84 L32 -62 L-32 -62Z',
  y0:-64,y1:173,w:68,cej:-38};
 for(const q of[PM,IN]){const p=svg(q.can)[0],n=p.length;q.h=y=>{y=clamp(y,q.y0-20,q.y1);let m=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1])m=Math.max(m,a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))}return m}}
 const tipShape=(w,y,len)=>svg(`M${-w} ${y-9} C${-w*.5} ${y-3} ${w*.5} ${y-3} ${w} ${y-9} C${w+1} ${y+len*.35} ${w*.72} ${y+len} 0 ${y+len} C${-w*.72} ${y+len} ${-w-1} ${y+len*.35} ${-w} ${y-9}Z`);
 const CEM={color:'#f7ecd2',to:'#ead6ac'},BON='#cf9a52';

 // the repair patchwork that fills the canal: u is -1..1 wall to wall, v is 0 (crown side) to 1 (root end)
 const patch=(q,{res=1.3,scrap=false}={})=>{const g=S.group(),p={},Y=v=>lerp(q.y0,q.y1,v),
   U=pts=>[G.smooth(pts.map(([u,v])=>[u*50,Y(v)]))[0].map(([x,y])=>[clamp(x/50,-1.01,1.01)*q.h(y),clamp(y,q.y0,q.y1)])],
   line=pts=>G.smooth(pts.map(([u,v])=>[u*q.h(Y(v)),Y(v)]),false)[0],torn=(sh,k=.6)=>c=>{c.strokeStyle=`rgba(255,253,246,${k})`;c.lineWidth=4.5;c.beginPath();sh[0].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke()};
  const bs=U([[-.92,0],[0,0],[.92,0],[.92,.5],[.92,1],[0,1],[-.92,1],[-.92,.5]]);
  p.base=S.paper(bs,{color:'#7ea6de',to:'#6b95d2',lift:0,thick:0,rim:0,rough:0,shadow:0,res,dir:'up'});g.add(p.base);
  p.fib=[[[-.52,1],[-.3,.78],[-.6,.55],[-.32,.3],[-.5,.02]],[[.5,1],[.62,.74],[.34,.52],[.6,.28],[.42,.02]],[[-.1,1],[.12,.8],[-.14,.56],[.14,.32],[-.08,.02]],[[.26,1],[.02,.7],[.3,.46],[.02,.2],[.2,.02]]].map((pts,i)=>{const L=line(pts),wd=[25,24,21,16][i]*q.h(Y(.5))/44,s=G.strip(L.filter((_,k)=>k%3===0||k===L.length-1),u=>wd*(.75+.35*Math.sin(u*9+i*2)));
   const n=S.paper(s,{color:['#cfdff5','#a9c6ee','#e3edfb','#bcd3f2'][i],lift:3,thick:1.4,rough:1.8,res,along:L,alongW:wd*2.4,paint:c=>{c.strokeStyle='rgba(58,96,160,.38)';c.lineWidth=1.5;for(const o of[-.28,.02,.3]){c.beginPath();L.forEach(([x,y],k)=>{const X=x+o*wd+Math.sin(y/9+o*8)*1.6;k?c.lineTo(X,y):c.moveTo(X,y)});c.stroke()}}});g.add(n);return n});
  p.bone=[[[-.62,.66],[-.2,.6],[.16,.68],[.2,.8],[-.12,.9],[-.56,.86],[-.72,.76]],[[-.06,.2],[.4,.13],[.7,.2],[.72,.36],[.36,.45],[.02,.38],[-.14,.29]]].map((pts,i)=>{const s=U(pts),r=rng(31+i),b=G.bbox(s),n=S.paper(s,{color:BON,to:mix(BON,'bronze',.28),lift:7,thick:2.6,rough:2.6,res,paint:c=>{c.strokeStyle='rgba(255,226,170,.42)';c.lineWidth=2;for(let k=0;k<4;k++){c.beginPath();c.ellipse(b.x+b.w/2,b.y+b.h/2,b.w*(.12+k*.12),b.h*(.1+k*.12),.2,0,7);c.stroke()}for(let k=0;k<26;k++){c.fillStyle='rgba(74,40,16,.78)';c.beginPath();c.ellipse(b.x+r()*b.w,b.y+r()*b.h,1.5+r()*2.2,1.1+r()*1.1,r()*3,0,7);c.fill()}torn(s,.55)(c)}});g.add(n);return n});
  if(scrap){p.bone[0].t0=1e9;const s=U([[-.62,.5],[-.3,.53],[-.02,.44],[.3,.5],[.6,.47],[.5,.6],[.64,.72],[.2,.7],[-.1,.78],[-.3,.7],[-.66,.73],[-.5,.62]]);p.red=S.paper(s,{color:'#d23a35',to:'#a8292b',lift:8,thick:2.6,rough:2.4,res,paint:c=>{c.strokeStyle='rgba(255,190,170,.5)';c.lineWidth=2.4;for(const o of[-.3,.1,.4]){c.beginPath();for(let v=.44;v<.8;v+=.03){const x=(o+.08*Math.sin(v*30+o*9))*q.h(Y(v));v>.44?c.lineTo(x,Y(v)):c.moveTo(x,Y(v))}c.stroke()}torn(s,.7)(c)}});g.add(p.red)}
  p.cem=[-1,1].map(d=>{const s=U([[-1,0],[-1,.2],[-1,.4],[-1,.6],[-1,.8],[-1,1],[-.5,1],[-.62,.86],[-.52,.72],[-.72,.56],[-.6,.42],[-.74,.27],[-.6,.12],[-.7,0]].map(([u,v],i)=>[u*d,i>6&&d>0?clamp(v+.05):v])),n=S.paper(s,{...CEM,lift:6,thick:2.4,rough:1.6,res,dir:'up',paint:c=>{c.lineWidth=1.6;for(const k of[.93,.85,.77]){c.strokeStyle='rgba(166,120,58,.42)';c.beginPath();for(let v=0;v<=1.001;v+=.05){const y=Y(v),x=d*q.h(y)*(k+.012*Math.sin(v*22));v?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}}});g.add(n);return n});
  {const L=line([[.04,1],[.16,.88],[-.06,.74],[.1,.58],[-.12,.44],[.04,.3],[-.1,.16],[.02,.02]]),M=line([[.02,.62],[.3,.5],[.24,.36],[.42,.24]]);p.nerve=[[L,6.4],[M,4.4]].map(([l,w])=>{const n=S.paper(G.strip(l.filter((_,k)=>k%2===0||k===l.length-1),w),{color:'#ffd257',to:'#f2b52f',lift:5,thick:1.6,rough:.3,rim:.6,res,along:l,alongW:30});g.add(n);return n})}
  g.parts=p;
  // start empty, then grow each tissue
  g.empty=()=>{p.base.set(-1,{wipe:0});p.fib.concat(p.nerve).forEach(n=>n.set(-1,{reveal:0}));p.bone.forEach(n=>n.set(-1,{s:0}));p.cem.forEach(n=>n.set(-1,{wipe:0}));return g};
  g.nerve=(t,d=1.1)=>{p.nerve[0].to(t,{reveal:1},d,'io');p.nerve[1].to(t+d*.55,{reveal:1},d*.6,'out');return g};
  g.fibrous=(t,d=.7,m=1)=>{p.base.to(t+.34,{wipe:m},d+.15,'io');p.fib.forEach((n,i)=>n.to(t+i*.09,{reveal:m},d,'io'));return g};
  g.bony=(t)=>{p.bone.forEach((n,i)=>n.set(t+i*.16,{rot:-30}).to(t+i*.16,{s:1,rot:0},.5,'back'));return g};
  g.cement=(t,d=.7,m=1)=>{p.cem.forEach((n,i)=>n.to(t+i*.1,{wipe:m},d,'io'));return g};
  g.clear=(t,d=.5)=>{p.nerve.forEach(n=>n.to(t,{reveal:0},d,'io'));p.bone.forEach((n,i)=>n.to(t+i*.06,{s:0,rot:40},d*.7,'in'));p.cem.forEach(n=>n.to(t+.1,{wipe:0},d,'io'));p.fib.forEach(n=>n.to(t+.1,{reveal:0},d,'io'));p.base.to(t+.1,{wipe:0},d,'io');return g};
  return g};

 // red pulp with fine vessels
 const pulpSheet=(q,o={})=>S.paper(q.can,{color:'#d9483f',to:'#b2352f',lift:2,thick:0,rim:.6,res:1.4,paint:c=>{c.lineCap='round';const vs=(pts,w,col)=>{const l=G.smooth(pts,false)[0];c.strokeStyle=col;c.lineWidth=w;c.beginPath();l.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
   const a='rgba(110,14,22,.55)',b='rgba(255,196,178,.45)',k=q.y1;vs([[-14,k],[-20,k-90],[-10,k-190],[-16,k-300],[-40,k-388]],6,a);vs([[-16,k-150],[-28,k-220],[-30,k-296]],3.4,a);vs([[16,k],[24,k-80],[12,k-180],[20,k-290],[40,k-392]],5,b);vs([[13,k-200],[-2,k-260],[2,k-350]],3,b);vs([[18,k-110],[36,k-60]],3,b);vs([[-19,k-80],[-38,k-40]],3,a);vs([[18,k-296],[0,k-330],[-10,k-372]],3,a)},...o});

 // layered cutaway immature tooth; everything a beat may need hangs on .parts
 const tooth=(q,{x=0,y=0,s=1,res=1.3,fill='patch',tip=0,scrap=false}={})=>{const g=S.group({x,y,s}),p={};
  const TY=q.y1-5,tipG=()=>S.group({px:0,py:TY});
  if(tip){p.tipSock=tipG();p.tipSock.add(S.paper(G.offset(tipShape(q.w,TY,tip),8.5),{color:'pdl',lift:0,thick:0,rim:0,shadow:0,rough:.6,res}));g.add(p.tipSock)}
  p.outer=S.paper(q.out,{color:'enamel',to:'#e9d9b6',lift:18,thick:4,res,paint:c=>{c.fillStyle='#d3ab6c';c.beginPath();c.moveTo(-260,q.cej+24);c.quadraticCurveTo(0,q.cej-34,260,q.cej+24);c.lineTo(260,420);c.lineTo(-260,420);c.fill()}});
  p.dentin=S.paper(q.dent,{color:'dentin',to:'#d6ae6c',lift:2,thick:0,rim:-1,res,paint:c=>{c.strokeStyle='rgba(150,104,44,.16)';c.lineWidth=2;for(let k=-14;k<34;k++){const y=k*17;for(const d of[-1,1]){c.beginPath();c.moveTo(d*30,y+16);c.quadraticCurveTo(d*70,y+4,d*130,y-22);c.stroke()}}}});
  p.hole=S.paper(q.can,{color:'#2c1510',to:'#3d2018',lift:0,thick:0,rim:-1.4,res,tex:.4});
  g.add(p.outer,p.dentin);
  if(tip){p.tip=tipG();p.tip.add(S.paper(tipShape(q.w,TY,tip),{color:'#fffaea',to:'#f1dfb4',lift:4,thick:2.4,rough:1,res,lit:.4,paint:c=>{c.strokeStyle='rgba(176,130,62,.55)';c.lineWidth=2;for(const k of[.3,.56,.8]){c.beginPath();c.moveTo(-q.w,TY-14+tip*(k-.3));c.quadraticCurveTo(0,TY+tip*k*1.3,q.w,TY-14+tip*(k-.3));c.stroke()}}}));g.add(p.tip);
   g.tip=(t,v,d=.6,e='back')=>{for(const n of[p.tip,p.tipSock])t<0?n.set(t,{sy:v}):n.to(t,{sy:v},d,e);return g}}
  g.add(p.hole);
  if(fill==='patch'){p.patch=patch(q,{res,scrap});g.add(p.patch)}
  if(fill==='gp'){p.gp=S.paper(q.can,{color:'orange',to:'#d97630',lift:2,thick:0,rim:-1,res,dir:'up'});const y=q.y1,w=q.h(y);p.stop=S.paper(svg(`M${-w-1} ${y-30} C${-w*.4} ${y-40} ${w*.4} ${y-40} ${w+1} ${y-30} L${w+2} ${y} L${-w-2} ${y}Z`),{...CEM,lift:6,thick:2.4,rough:1.2,res});g.add(p.gp,p.stop)}
  if(q===PM){p.acc=S.paper(q.acc,{color:'#2c1510',lift:0,thick:0,rim:0,shadow:0,res});g.kids.splice(g.kids.indexOf(p.hole),0,p.acc);S.nodes=S.nodes.filter(n=>n!==p.acc);p.acc.parent=g}
  p.plug=S.paper(q.plug,{color:'#dfe7ef',to:'#b4c3d4',lift:4,thick:1.6,rim:1,res,paint:c=>{c.fillStyle='rgba(255,255,255,.5)';if(q===PM)c.fillRect(-40,-300,80,104);c.fillStyle='rgba(50,70,100,.2)';if(q===PM)c.fillRect(-32,-198,64,3)}});g.add(p.plug);
  g.parts=p;return g};

 // bone and gum, edge to edge. teeth: x of every tooth so the gum scallops round them; f=-1 hangs it from above
 const ridge=(g,xs,{f=1,seed=4,wide=600,res=1.1,flat=420}={})=>{const p={},F=q=>f<0?G.tf(q,{sy:-1}):q,sc=X=>{for(let i=0;i<xs.length-1;i++)if(X>=xs[i]&&X<=xs[i+1]){const sp=xs[i+1]-xs[i],t=(X-xs[i])/sp;return sp>flat?.22*Math.pow(Math.sin(Math.PI*t),.7):Math.pow(Math.sin(Math.PI*t),2.6)}return .1};
  const r=rng(seed),cr=[],gm=[];for(let X=-wide;X<=wide;X+=12){cr.push([X,34-34*sc(X)]);gm.push([X,-40-92*sc(X)])}
  for(let X=wide;X>=-wide;X-=12)gm.push([X,68+9*Math.sin(X/60)-12*sc(X)]);
  const sp=[...Array(Math.round(wide*.55))].map(()=>[r()*2*wide-wide,50+r()*520,4+r()*12,r()]);
  p.bone=S.paper(F([[...cr,[wide,600],[-wide,600]]]),{color:'bone',to:mix('bone','marrow',.38),lift:16,thick:4,res,paint:c=>{for(const[X,Y,R,k]of sp){c.fillStyle=k>.5?'rgba(176,132,74,.8)':'rgba(196,154,94,.7)';c.beginPath();c.ellipse(X,f*Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.32)';c.beginPath();c.ellipse(X-R*.12,f*Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}}});
  p.gum=S.paper(F([gm]),{color:'gum',to:mix('gum','pulp',.24),lift:12,thick:4,res,paint:c=>{for(let i=0;i<240;i++){c.fillStyle='rgba(255,226,226,.3)';c.beginPath();c.ellipse(r()*2*wide-wide,f*(r()*190-130),2.2,1.5,0,0,7);c.fill()}}});
  p.sock=(X,q,s=1)=>S.paper(G.tf([G.offset(svg(q.out),9)[0].map(([a,b])=>[a,Math.max(b,24)])],{x:X,s,sy:f*s}),{color:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0,res});
  return p};
 const crown=(d,X,o={})=>S.paper(d,{x:X,y:0,color:'#e6dcc6',to:'#cbb891',lift:14,thick:4,px:0,py:0,...o});
 const CAN3='M-74 -40 C-102 -120 -112 -196 -88 -250 C-62 -290 -22 -322 0 -328 C24 -320 62 -290 88 -248 C112 -194 100 -120 74 -40 L62 60 L-62 60Z';
 const goldLine=(pts,w,o={})=>S.paper(G.strip(pts,w),{color:'#ffd257',to:'gold',lift:4,thick:1,rough:.3,...o});

 // ------------------------------------------------------------------ hero jaw: beats 1-3, 9 and 10
 const J=S.group({x:540,y:990,s:1.15,order:10}),R=ridge(J,[-690,-470,-254,0,318,706,1010],{res:1.35,wide:860});
 const nb=[crown(svg(D.lowerMolar),706),crown(G.tf(svg(IN.out),{sx:.72,sy:.98}),-690),crown(CAN3,-470),crown(svg(D.premolar),-254),crown(svg(D.lowerMolar),318)];
 const sock=R.sock(0,PM);
 const les=S.paper(G.blob(0,226,132,82,{seed:3,amp:.1}),{color:'#a5302f',to:'#4a1a18',lift:2,rim:.4,thick:0,res:1.5});les.sway({rot:1.5,period:4});
 const inflamed=S.glow({x:0,y:226,r:240,color:'red'});
 const H=tooth(PM,{res:2,tip:52}),hp=H.parts;
 // torn bone scraps that close the lesion in beat 9, outer ring first
 const heal=[];{const r=rng(12);[[128,78,11],[86,52,8],[40,24,5]].forEach(([a,b,n],k)=>{for(let i=0;i<n;i++){const u=i/n*6.283+k*.4,x=a*Math.cos(u)*.86,y=228+b*Math.sin(u)*.86,w=k===2?30:38;heal.push(Object.assign(S.paper(G.blob(x,y,w*(1+r()*.25),w*(.72+r()*.2),{seed:i+k*20+3,amp:.2,lobes:7}),{color:['#e6c791','#dfbc82','#ecd29f'][(i+k)%3],to:'#d3ab6c',lift:2,thick:.8,rim:.6,rough:2.4,res:1.4,rot:0,paint:c=>{for(let j=0;j<7;j++){c.fillStyle='rgba(150,104,50,.5)';c.beginPath();c.ellipse(x+(r()-.5)*w*1.5,y+(r()-.5)*w,2+r()*3,2+r()*2,r()*3,0,7);c.fill()}}}),{ring:k}))}})}
 J.add(...nb,R.bone,sock,inflamed,les,...heal,R.gum,H);J.parts=R;

 // beat 1: living pulp, then a dead one
 const red=pulpSheet(PM,{res:2}).sway({x:0,y:1.6,period:1.1});
 const dead=S.morph(svg(PM.can),svg('M-14 -96 C-34 -120 -44 -146 -34 -170 C-24 -158 -20 -146 -8 -150 C6 -160 20 -142 32 -164 C40 -138 24 -112 12 -92 C22 -60 6 -30 14 0 C22 32 4 60 12 92 C18 120 8 146 4 170 C-4 150 -14 122 -8 92 C-16 60 -2 30 -10 0 C-18 -32 0 -62 -14 -96Z'),{color:'#3b1f1a',to:'#120908',lift:3,thick:1.5,res:1.5,dir:'down',rough:2,m:0});
 const door=S.paper(PM.out,{color:'enamel',to:'#eadbb9',lift:16,thick:4,res:1.6,px:-122,py:0,paint:c=>{c.fillStyle='#dcb87c';c.beginPath();c.moveTo(-260,PM.cej+22);c.quadraticCurveTo(0,PM.cej-30,260,PM.cej+22);c.lineTo(260,420);c.lineTo(-260,420);c.fill();c.lineCap='round';c.strokeStyle='rgba(150,112,60,.25)';c.lineWidth=5;for(const[a,b]of[[-46,-1],[44,1]]){c.beginPath();c.moveTo(a,-268);c.quadraticCurveTo(a+b*16,-190,a*.62,-110);c.stroke()}c.strokeStyle='rgba(120,80,36,.16)';c.lineWidth=3;for(let i=0;i<9;i++){c.beginPath();c.moveTo(-62+i*15.5,-20);c.quadraticCurveTo(-66+i*16.5,90,-62+i*15.5,192);c.stroke()}}});
 const ring=(()=>{const l=svg(PM.out)[0],i=l.findIndex(([x,y])=>x>70&&y>-64&&y<-50),a=l.slice(0,l.findIndex(([x,y],k)=>k>10&&x>0&&y>-64)+1).reverse();return goldLine(a.filter((_,k)=>k%2===0),11,{along:a,alongW:44,res:1.5})})();
 const halo=S.glow({x:0,y:-190,r:330,color:'gold'});
 // beat 3: blood with a moving surface, drawn from a baked sheet of paper so it keeps the same grain
 const bloodSrc=S.paper(PM.can,{color:'#c22f2c',to:'#8f1d20',lift:0,thick:0,rim:.6,res:1.8});S.nodes=S.nodes.filter(n=>n!==bloodSrc);
 const blood=S.dyn((c,t,n)=>{const f=n.get('m',t);if(f<=0)return;const m=bloodSrc.bake(),y=lerp(212,PM.y0+2,f),k=Math.min(1,f*5)*(f<.995?1:.35);c.beginPath();c.moveTo(-90,230);for(let x=-90;x<=90;x+=6)c.lineTo(x,y+Math.sin(x/17+t*6)*4*k+Math.sin(x/31-t*4)*3*k);c.lineTo(90,230);c.closePath();c.clip();c.drawImage(m.face,m.x,m.y,m.w,m.h);const r=rng(5);for(let i=0;i<26;i++){const X=(r()-.5)*80,Y0=r()*300,Y=200-((Y0+t*26)%300);if(Y<y+10)continue;c.fillStyle='rgba(255,150,130,.42)';c.beginPath();c.ellipse(X,Y,5.4,3.4,r()*3+t*.4,0,7);c.fill()}
   c.strokeStyle='rgba(255,196,180,.75)';c.lineWidth=3;const hw=PM.h(y)-1;if(y<204){c.beginPath();for(let i=0;i<=20;i++){const x=(i/10-1)*hw,yy=y+1.5+Math.sin(x/17+t*6)*4*k+Math.sin(x/31-t*4)*3*k;i?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke()}},{m:0});
 const pool=S.paper(G.blob(0,226,92,40,{seed:7,amp:.12}),{color:'#c22f2c',to:'#8f1d20',lift:2,thick:0,res:1.4});
 const file=K.file(S,{x:0,y:0,s:.86,len:640,color:'purple'});
 {const k=H.kids,i=k.indexOf(hp.patch);H.add(blood,red,dead,file,door,halo,ring);H.kids=[hp.tipSock,hp.outer,hp.dentin,hp.tip,hp.acc,hp.hole,dead,red,blood,file,hp.patch,hp.plug,halo,door,ring];H.kids.splice(H.kids.indexOf(red),1);H.kids.splice(H.kids.indexOf(dead),0,red)}
 J.add(pool);J.kids.splice(J.kids.indexOf(H),0,J.kids.pop());

 // probe: generic pulp tester, contact point at 0,0, body running up to the right
 const probe=S.group({x:0,y:0,order:30,rot:-22});probe.add(
  S.paper(G.rrect(150,-34,360,68,30),{color:'blue',to:'navy2',lift:20,thick:6,paint:c=>{c.fillStyle='rgba(207,223,245,.9)';c.beginPath();c.roundRect(214,-15,92,30,8);c.fill();c.fillStyle='#f2bf47';for(let i=0;i<3;i++){c.beginPath();c.arc(346+i*34,0,9,0,7);c.fill()}}}),
  S.paper('M70 -10 L160 -26 L160 26 L70 10Z',{color:'steel',to:'sky',lift:14,thick:4}),
  S.paper(G.rrect(0,-8,84,16,8),{color:'gold',to:'gold2',lift:12,thick:3}));

 // ---- beat 1
 S.headline('b1',{sub:'What grows inside a treated root'});
 const d=at('b1','died'),th=at('b1','Then'),pa=at('b1','passed'),ts=at('b1','pulp',1);
 J.from(-.6,{y:'+=120'},1,'soft').to(.2,{s:1.18,y:995},th,'sine');
 for(const u of[.1,.62])if(u+.4<d)red.to(u,{sx:1.09,sy:1.012},.13,'out').to(u+.13,{sx:1,sy:1},.3,'sine');
 les.set(-1,{s:0}).to(d+.15,{s:.8},.7,'back');inflamed.set(-1,{a:0});
 dead.set(-1,{wipe:0}).to(d-.12,{wipe:1},.5,'io').to(d+.42,{m:1},.5,'back').to(d+.42,{rot:4},.5);red.hide(d+.4);S.sfx(d,'drop',.8);
 hp.patch.empty();hp.plug.show(th+.62);hp.acc.show(th+.62);H.tip(-1,0);blood.show(B.b3.t0);file.t0=1e9;pool.t0=1e9;
 door.from(th-.05,{flip:92},.6,'soft').sfx(th,'flip',.8);dead.hide(th+.62);les.to(th+.6,{s:0},.05);
 halo.set(-1,{a:0}).to(pa+.1,{a:.55},.3,'out').to(pa+.7,{a:.25},.5).to(ts+.1,{a:.6},.3).to(B.b1.t1,{a:0},.4);
 ring.set(-1,{reveal:0}).to(pa+.05,{reveal:1},.75,'io').to(B.b1.t1+.05,{a:0},.3);
 const px=(x,y,s,jx,jy)=>({x:jx+x*s,y:jy+y*s});
 {const q=px(113,-214,1.18,540,995);probe.set(-1,{x:q.x+16,y:q.y+2});probe.from(th+.15,{x:'+=560',y:'-=230'},pa-th-.1,'out').to(pa+.08,{x:'-=14'},.12,'io').to(pa+.3,{x:'+=10'},.25).to(ts+.05,{x:'-=10'},.14).to(B.b1.t1-.05,{x:'+=640',y:'-=260'},.45,'in');S.sfx(pa,'tick',1)}
 const plus=S.tag('Positive',{x:842,y:1010,size:46,color:'gold',order:32}).from(pa+.35,{s:.4,a:0},.4,'back').exit(B.b1.t1,{a:0,y:'-=30'},.25);S.sfx(pa+.4,'pop',.6);

 // ---- beat 2: open the door, push in on the canal, one tissue per word
 {const t=B.b2.t0;door.to(t-.05,{flip:92},.55,'in');door.t1=t+.5;S.sfx(t,'flip',.7);
  J.to(t-.1,{s:1.93,y:828},1.25,'io');
  const one=S.tag('One tooth',{x:862,y:700,size:44,color:'navy',order:32}).from(at('b2','2015'),{x:'+=300'},.5,'soft').exit(at('b2','but'),{x:'+=300'},.4);
  const p=hp.patch,n=at('b2','nerve'),f=at('b2','fibrous'),b=at('b2','bone-like'),c=at('b2','cementum-like');
  p.nerve(n-.15,1.1);S.sfx(n,'slide',.5);p.fibrous(f-.1,.65);S.sfx(f,'whoosh',.5);p.bony(b-.05);S.sfx(b,'tap',.6);p.cement(c-.15,.75);H.tip(c+.1,.62);S.sfx(c,'slide',.6);
  const end=B.b2.t1+.05;
  S.callout('Nerve fibers',{x:208,y:742,tx:530,ty:772,t0:n+.15,t1:end,size:38,r:20});
  S.callout('Fibrous',{x:880,y:900,tx:556,ty:950,t0:f+.05,t1:end,size:38,color:'sky',r:20});
  S.callout('Bone-like',{x:186,y:1030,tx:506,ty:1080,t0:b+.05,t1:end,size:38,color:'#dda964',r:20});
  S.callout('Cementum-like',{x:852,y:1120,tx:624,ty:1150,t0:c+.05,t1:end,size:38,color:'cream',r:20});}

 // ---- beat 3: rewind, bleed, seal, first tissue
 {const t=B.b3.t0,dr=at('b3','draws'),bl=at('b3','blood'),im=at('b3','immature'),ti=at('b3','tissue'),gr=at('b3','grow');
  J.to(t-.15,{s:1.02,y:1035},1.1,'io');hp.patch.clear(t-.1,.5);H.tip(t,0,.4,'in');S.sfx(t,'whoosh',.6);
  hp.plug.to(t+.25,{y:'-=320'},.5,'in').to(t+.78,{a:0},.05);
  file.t0=t+.55;file.set(-1,{y:-640}).to(t+.55,{y:196},dr-t-.5,'out').to(dr+.05,{y:222},.16,'io').to(dr+.24,{y:206},.14).to(dr+.38,{y:224},.14).to(bl+.12,{y:-700},.6,'in');file.t1=bl+.75;S.sfx(dr+.1,'tick',.8);
  pool.from(dr+.12,{s:0},.5,'back').exit(ti+.2,{s:.1},.6);blood.to(bl+.02,{m:1},1.15,'io');S.sfx(bl,'drop',1);
  S.callout('Open apex',{x:846,y:1160,tx:604,ty:1242,t0:im-.05,t1:ti+.5,size:40,r:24});
  hp.plug.set(im+.35,{a:1}).to(im+.4,{y:'+=320'},.5,'out');S.sfx(im+.8,'tap',.8);
  S.callout('Seal',{x:176,y:742,tx:512,ty:884,t0:im+.85,t1:B.b4.t0-.6,size:40,color:'pale',r:22});
  const e3=B.b4.t0-.3-ti;hp.patch.cement(ti-.05,e3*.8).fibrous(ti+.15,e3*.75);hp.patch.parts.bone.forEach((n,i)=>n.to(gr-.1+i*.2,{s:1,rot:0},.45,'back'));hp.patch.nerve(gr-.15,B.b4.t0-gr-.2);S.sfx(gr,'slide',.6);
  J.to(ti-.1,{s:1.1,y:1012},1.1,'sine')}

 S.headline('b4',{text:'Repair,\nor a mix'});
 // ------------------------------------------------------------------ beat 4: promised and found, then the 12 studies
 const slide=S.paper(G.rrect(-80,-318,160,552,12),{color:'#e9f0f9',to:'#c2d3ea',lift:16,thick:4,res:1.4,paint:c=>{c.fillStyle='#7ea6de';c.fillRect(-90,-330,180,84);c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.moveTo(-80,-60);c.lineTo(-20,-246);c.lineTo(14,-246);c.lineTo(-80,60);c.fill();c.strokeStyle='rgba(63,115,196,.4)';c.lineWidth=2;c.strokeRect(-70,-234,140,456)}});
 const glass=()=>{const n=S.paper(G.rrect(-80,-318,160,552,12),{lift:16,px:0,py:0});n.bake=()=>slide.bake();return n};slide.t1=-1;
 const panel=S.paper(G.rrect(40,604,1000,740,40),{color:'#171d2c',to:'#1a2741',order:5,lift:26,rough:.4,thick:3});
 const strip=(o={})=>{const g=S.group(),pl=S.paper(G.svg('M-40 -112 C-62 -146 -64 -186 -50 -214 C-36 -198 -18 -190 0 -190 C18 -190 36 -198 50 -214 C64 -186 62 -146 40 -112 L39 -84 L-39 -84Z'),{color:'#dfe7ef',to:'#b4c3d4',lift:8,thick:3,res:1.6}),bk=S.paper(PM.can,{color:'#7ea6de',lift:14,thick:4,res:1.4}),p=patch(PM,{res:1.7,...o});g.add(bk,pl,p);g.parts={p,pl,bk};return g};
 {const t=B.b4.t0,pr=at('b4','promises'),pu=at('b4','pulp'),fw=at('b4','few'),hu=at('b4','human'),st=at('b4','studies'),re=at('b4','repair'),mi=at('b4','mixed'),x5=B.b5.t0;
  for(const n of[hp.patch,hp.plug])n.to(t-.3,{a:0},.01).to(t+.6,{a:1},.01);blood.t1=t-.3;
  J.to(t-.3,{y:'+=900'},.65,'in').to(t+.5,{s:1.12,x:540},.01);
  panel.from(t-.2,{y:'+=800'},.7,'soft').sfx(t-.1,'slide',.6);
  // A: what was found
  const A=S.group({x:540,y:1012,s:1.1,order:22}),ga=glass(),sa=strip();A.add(ga,sa);ga.t0=1e9;A.show(t-.3);
  A.to(t-.25,{x:316,y:930,s:1.3},.85,'soft').sway({rot:.8,period:4});
  // promised: a clean pulp swinging in on a thread
  const Pm=S.group({x:752,y:930,s:1.3,order:21}),swing=S.group({y:-560}),ps=pulpSheet(PM,{lift:18,thick:4,res:1.7,y:560,px:0,py:0});swing.add(goldLine([[0,-300],[0,372]],4,{lift:2}),ps);Pm.add(swing);
  Pm.from(pr-.15,{y:'-=60',a:1},.4);swing.set(-1,{rot:-24}).to(pr-.15,{rot:0},1.5,'spring').to(fw-.15,{rot:-30},.55,'in');Pm.to(fw-.05,{x:'+=560'},.5,'in');Pm.t1=fw+.5;S.sfx(pr,'whoosh',.7);
  const l1=S.tag('Promised',{x:752,y:1272,size:42,color:'gold',order:24}).from(pu-.05,{s:.4,a:0},.35,'back').exit(fw-.1,{a:0},.25),l2=S.tag('Found',{x:316,y:1272,size:42,color:'pale',order:24}).from(t+.45,{s:.4,a:0},.35,'back').exit(fw-.1,{a:0},.25);S.sfx(pu,'pop',.5);
  // histology: the strip goes under glass, ten more slides fan out behind it, the twelfth waits behind the first
  ga.t0=fw-.05;ga.from(fw-.05,{s:.3,a:0},.45,'back');A.to(fw-.05,{x:530,y:1002,s:1.1},.7,'io');S.sfx(fw,'tap',.7);
  const C=S.group({x:530,y:1002,s:1.1,rot:0,order:20}),gc=glass(),sc=strip({scrap:true});C.add(gc,sc);C.show(fw+.66).to(Math.max(hu+.1,fw+.66),{x:556,rot:4},.4,'back');
  const fan=[];for(let i=0;i<10;i++){const u=i/9*2-1,an=u*30,n=glass();n.o.order=12+i*.1;n.set(-1,{x:540+u*395,y:812+62*u*u,rot:an*.62,s:.62});n.from(hu-.1+i*.06,{y:'-=420',rot:an+50,x:'+=160'},.55,'soft');n.sway({rot:.7,period:4,phase:i*.13});fan.push(n)}S.sfx(hu,'flip',.8);S.sfx(hu+.4,'flip',.5);
  const N=S.text('12',{size:190,x:190,y:1125,color:'yellow',order:26}).from(st-.05,{s:.3,a:0},.45,'back'),Nl=S.text('human studies',{size:42,weight:600,x:190,y:1250,color:'enamel',order:26}).from(st+.1,{y:'+=30',a:0},.4);S.sfx(st,'pop',.7);
  A.to(re-.1,{x:520,y:1006,s:1.14},.45,'back');C.to(mi-.15,{x:842,rot:0,y:1006,s:1.14},.7,'back');S.sfx(mi,'slide',.8);
  const t1=S.tag('Repair',{x:520,y:684,size:40,color:'navy',order:27}).from(re+.02,{s:.4,a:0},.35,'back'),t2=S.tag('Mixed',{x:842,y:684,size:40,color:'navy',order:27}).from(mi+.35,{s:.4,a:0},.35,'back');S.sfx(re,'tap',.6);
  sc.parts.p.parts.red.to(mi+.75,{s:1.16},.22,'out').to(mi+.97,{s:1},.5,'spring').to(mi+1.6,{s:1.12},.25,'out').to(mi+1.85,{s:1},.5,'spring');
  // leave
  const o=x5-.3;[t1,t2,N,Nl].forEach(n=>n.exit(o,{a:0},.25));fan.forEach((n,i)=>n.exit(o+i*.02,{y:'-=520',rot:'+=20',a:0},.45,'in'));C.exit(o,{x:'+=420',rot:24},.45,'in');ga.exit(o,{a:0,s:.6},.3);
  A.to(o+.05,{x:96,y:862,s:.16},.6,'io');A.t1=o+.68}

 // ------------------------------------------------------------------ beat 5: 100 roots, five rows of twenty
 {const t=B.b5.t0,le=at('b5','lengthen'),yr=at('b5','2020'),me=at('b5','meta-analysis'),pc=at('b5','16%'),ga=at('b5','gained'),out=Math.max(B.b6.t0-.5,Math.min(B.b5.t1-.12,B.b6.t0-.2)),X=i=>93.5+(i%20)*47,Y=i=>818+Math.floor(i/20)*102;
  const icon='M-11 28 C-19 21 -22 12 -19 4 C-16 -4 -6 -3 0 3 C6 -3 16 -4 19 4 C22 12 19 21 11 28 C13 45 13 65 12 82 L-12 82 C-13 65 -13 45 -11 28Z',cr=c=>{c.fillStyle='#f4ecdc';c.beginPath();c.moveTo(-30,-12);c.lineTo(30,-12);c.lineTo(30,27);c.quadraticCurveTo(0,21,-30,27);c.fill()},proto=(s,o)=>{const q=S.paper(s,{thick:2.4,res:1.5,rough:.5,...o});S.nodes=S.nodes.filter(n=>n!==q);return q};
  const pb=proto(icon,{color:'#8ea6c9',to:'#6c86ad',paint:cr}),pg=proto(icon,{color:'#ffd257',to:'#f0b53a',paint:cr}),ps=proto('M-12 80 L12 80 L10 88 L-10 88Z',{color:'#fff9e8',thick:1,lit:.2}),pl=proto('M-12 80 L12 80 C12 89 9 93.2 0 93.2 C-9 93.2 -12 89 -12 80Z',{color:'#fff9e8',thick:1,lit:.2});
  const g=S.group({order:14}),mk=(p,i,o)=>{const n=S.paper(p.shape,{x:X(i),y:Y(i),px:0,py:0,lift:6,...o});n.bake=()=>p.bake();g.add(n);return n};
  const lines=[0,1,2,3,4].map(r=>{const n=S.paper(G.rect(66,Y(r*20)+93.2,948,3.4),{color:'gold',lift:2,thick:0,rough:.2,dir:'right'});g.add(n);n.set(-1,{wipe:0}).to(me-.2+r*.09,{wipe:1},.7,'io');return n});S.sfx(me,'slide',.6);
  for(let i=0;i<100;i++){const n=mk(pb,i);n.from(t-.22+(i%20)*.018+Math.floor(i/20)*.06,{s:0},.4,'back');if(i>0&&i<16)n.t1=pc+.3+i*.03;if(i===0)n.t1=pc+.3;else if(i>=16)n.to(pc+.1,{shade:.5},.6);
   if(i<77){const q=mk(ps,i,{lift:3}),u=le+i/77*.95;q.set(-1,{sy:0,y:Y(i)});q.py=80;q.show(u).to(u,{sy:1},.3,'back');if(i<16)q.t1=pc+.3+i*.03;else q.to(pc+.1,{shade:.4},.6)}
   if(i<16){const u=pc+.02+i*.035,g0=mk(pg,i,{lift:12}).from(u,{s:.5},.4,'back'),q=mk(pl,i,{lift:3}),w=at('b5','fifth')+.1+i*.035;q.py=80;q.set(-1,{sy:0}).show(u).to(u+.1,{sy:1},.5,'back');for(const n of[g0,q])n.to(w,{y:'-=9'},.14,'out').to(w+.14,{y:Y(i)},.3,'back')}}
  S.sfx(le,'tick',.7);S.sfx(le+.5,'tick',.5);S.sfx(pc,'pop',1);
  const c1=S.counter({x:200,y:688,size:132,suffix:'%',color:'enamel',order:16}).from(le-.05,{s:.4,a:0},.35,'back').to(le,{v:77},1.1,'out').to(pc-.1,{a:.7},.5),
   c1l=S.text('any new length',{x:200,y:778,size:38,weight:600,color:'enamel',order:16}).from(le+.15,{a:0,y:'+=20'},.35).to(pc-.1,{a:.7},.5),
   c2=S.counter({x:700,y:688,size:150,suffix:'%',color:'yellow',order:16}).from(pc-.05,{s:.4,a:0},.4,'back').to(pc,{v:16},.6,'out'),
   c2l=S.text('a fifth longer, or more',{x:700,y:778,size:38,weight:600,color:'enamel',order:16}).from(ga-.05,{a:0,y:'+=20'},.35);
  g.to(out,{y:'+=820'},.5,'in');g.t1=out+.5;panel.exit(out,{y:'+=820'},.5,'in');[c1,c1l,c2,c2l].forEach(n=>n.exit(out-.02,{a:0},.25))}

 // ------------------------------------------------------------------ beat 6: apexification and regeneration side by side
 const die=(o={})=>{const g=S.group(o);g.add(S.paper(G.rrect(-62,-62,124,124,24),{color:'cream',to:'#dccfae',lift:20,thick:7,paint:c=>{c.fillStyle='#1b3266';for(const[x,y]of[[-31,-31],[31,-31],[0,0],[-31,31],[31,31]]){c.beginPath();c.arc(x,y,12,0,7);c.fill()}}}));return g};
 {const t=B.b6.t0,ra=at('b6','randomized'),ap=at('b6','apexification'),su=at('b6','survived'),fo=at('b6','followed'),rg=at('b6','Regeneration'),mo=at('b6','more'),out=B.b7.t0-.25,X0=272,mm=30;
  const J2=S.group({x:540,y:950,s:1.02,order:10}),r=ridge(J2,[-X0*2.4,-X0,X0,X0*2.4],{seed:9,res:1.3,wide:620}),L=tooth(PM,{x:-X0,fill:'gp',tip:.6*mm,res:1.6}),Q=tooth(PM,{x:X0,fill:'patch',tip:1.64*mm,res:1.6});
  const level=goldLine([[-X0-150,200],[X0+150,200]],3.4,{lift:2,dir:'right'});
  J2.add(r.bone,r.sock(-X0,PM),r.sock(X0,PM),r.gum,level,L,Q);
  J2.from(t-.02,{y:'+=880'},.65,'soft');S.sfx(t+.05,'slide',.6);
  L.tip(-1,0);Q.tip(-1,0);
  L.parts.gp.set(-1,{wipe:0}).to(ap-.25,{wipe:1},.9,'io');L.parts.stop.from(ap-.45,{y:'+=60',s:.4,a:0},.45,'back');S.sfx(ap,'slide',.6);
  const la=S.tag('Apexification',{x:262,y:1284,size:40,color:'orange',ink:'night',order:28}).from(ap-.05,{s:.4,a:0},.4,'back'),lb=S.tag('Regeneration',{x:818,y:1284,size:40,color:'sky',order:28}).from(t+.45,{s:.4,a:0},.4,'back');S.sfx(ap,'pop',.5);
  const dc=die({x:540,y:770,order:26});dc.from(ra-.25,{y:'-=330',rot:-300},.75,'bounce').to(fo-.2,{s:.1,rot:180},.25,'in');dc.t1=fo+.05;
  // twelve months go round while both teeth are followed
  const dial=S.dyn((c,t)=>{const k=clamp((t-fo-.15)/(su-fo-.3))*12;for(let i=0;i<12;i++){const a0=(i*30-90+3)*Math.PI/180,a1=(i*30-60-3)*Math.PI/180,f=clamp(k-i);c.lineWidth=26;c.strokeStyle='rgba(244,236,220,.2)';c.beginPath();c.arc(0,0,96,a0,a1);c.stroke();if(f>0){c.strokeStyle=PAL.gold;c.beginPath();c.arc(0,0,96,a0,lerp(a0,a1,f));c.stroke()}}},{x:540,y:772,order:26}).from(fo-.05,{s:.4,a:0},.35,'back').exit(su-.12,{s:1.25,a:0},.2);
  const dt=S.text('1 year',{x:540,y:774,size:44,weight:700,color:'enamel',order:27}).from(fo,{s:.4,a:0},.35,'back').exit(su-.14,{a:0},.15);S.sfx(fo+.2,'tick',.6);S.sfx(ra,'tap',.9);S.sfx(ra+.3,'tap',.5);
  const ct=S.text('100%',{x:540,y:758,size:112,color:'yellow',order:27}).from(su-.02,{s:.4,a:0},.45,'back').exit(rg-.1,{a:0,y:'-=60'},.35),cl=S.text('1-year survival',{x:540,y:846,size:38,weight:600,color:'enamel',order:27}).from(su+.15,{a:0,y:'+=20'},.3).exit(rg-.1,{a:0,y:'-=60'},.35);S.sfx(su,'thud',.7);
  [L,Q].forEach((n,i)=>n.to(su+i*.06,{y:-16},.16,'out').to(su+.16+i*.06,{y:0},.4,'bounce'));
  // push in on the root ends; tips and bars share one scale: 30 units per mm
  J2.to(rg-.15,{s:1.42,y:792},1.1,'io');la.to(rg-.15,{x:192},1.1,'io');lb.to(rg-.15,{x:888},1.1,'io');
  level.set(-1,{wipe:0}).to(rg+.1,{wipe:1},.7,'io');
  L.tip(rg+.5,1);Q.tip(mo-.3,1,.8);
  // the same gains as bars hanging from the starting level: 0.60 and 1.64 on one scale
  const by=792+200*1.42,bar=(x,v,c,to)=>S.paper(G.rrect(-50,0,100,v*108,6),{x,y:by,color:c,to,order:24,lift:14,thick:4,dir:'down',px:0,py:0});
  const b1=bar(478,.6,'orange','#d97630'),b2=bar(602,1.64,'sky','#6f9ad8'),nt=S.tag('New root',{x:540,y:by-52,size:40,color:'navy',order:25}).from(rg+.35,{s:.4,a:0},.35,'back');
  b1.set(-1,{wipe:0}).to(rg+.5,{wipe:1},.5,'out');b2.set(-1,{wipe:0}).to(mo-.25,{wipe:1},.75,'out');S.sfx(rg+.5,'tick',.6);S.sfx(mo,'slide',.8);
  [b1,b2,nt].forEach(n=>n.exit(out,{y:'+=700'},.45,'in'));
  J2.exit(out,{y:'+=900'},.5,'in');[la,lb].forEach(n=>n.exit(out-.03,{a:0,y:'+=60'},.25))}

 // ------------------------------------------------------------------ beat 7: injured upper incisors, seven years
 {const t=B.b7.t0,ij=at('b7','injured'),ic=at('b7','incisors'),lo=at('b7','longer'),li=at('b7','linked'),fw=at('b7','fewer'),ls=at('b7','lost'),rn=at('b7','randomized'),out=Math.max(B.b8.t0-.42,Math.min(B.b7.t1-.02,B.b8.t0-.1)),X0=196,y=794,s=.94;
  const J3=S.group({x:540,y,s,order:10}),r=ridge(J3,[-X0*2.9,-X0,X0,X0*2.9],{f:-1,seed:15,wide:640,res:1.2,flat:330}),side=[-1,1].map(k=>crown(G.tf(svg(IN.out),{sy:-.86,sx:.8}),k*X0*2.42)),L=tooth(IN,{x:-X0,fill:'gp',res:1.5}),Q=tooth(IN,{x:X0,fill:'patch',res:1.5});
  L.set(-1,{sy:-1});Q.set(-1,{sy:-1});const lit=S.glow({x:-X0,y:170,r:300,color:'gold'}).set(-1,{a:0});
  J3.add(...side,r.bone,r.sock(-X0,IN),r.sock(X0,IN),r.gum,lit,L,Q);
  J3.from(t-.22,{y:'-=780'},.75,'soft');S.sfx(t-.05,'slide',.6);
  // the injury: a corner of each crown is knocked off
  for(const[n,k]of[[L,1],[Q,-1]]){const cs=svg(`M${k*110} -330 L${k*28} -330 L${k*44} -304 L${k*62} -298 L${k*78} -268 L${k*110} -246Z`),bite=S.paper(cs,{color:'#39322f',lift:0,thick:0,rim:0,shadow:0,rough:.8});
   n.parts.outer.o.rough=1;const o=n.parts.outer,sh=svg(IN.out)[0];
   const chip=S.paper(svg(`M${k*104} -272 C${k*106} -302 ${k*94} -312 ${k*70} -315 L${k*34} -318 L${k*46} -300 L${k*64} -294 L${k*80} -266 L${k*102} -246Z`),{color:'enamel',to:'#e2d3b0',lift:14,thick:4,res:1.5});n.add(chip);chip.show(-1).to(ij+.1,{x:k*70,y:-150,rot:k*150},.7,'in').to(ij+.55,{a:0},.25);chip.t1=ij+.85;
   const cut=sh.filter(([x,yy])=>!(k*x>40&&yy<-240)),i0=cut.findIndex(([x,yy],i)=>{const a=cut[(i+1)%cut.length];return Math.hypot(a[0]-x,a[1]-yy)>60}),tr=k>0?[[36,-317],[46,-300],[64,-294],[80,-266],[103,-246]]:[[-103,-246],[-80,-266],[-64,-294],[-46,-300],[-36,-317]];cut.splice(i0+1,0,...tr);o.shape=[cut];const oo=o.o;o.bake=(()=>{let sp;return()=>sp||(sp=(()=>{const z=S.paper([cut],{...oo});S.nodes=S.nodes.filter(q=>q!==z);return z.bake()})())})();
   n.to(ij+.05,{x:'+='+(-k*10)},.07).to(ij+.12,{x:'+='+(k*16)},.09).to(ij+.21,{x:'+='+(-k*6)},.2,'back')}
  S.sfx(ij+.05,'snip',.9);
  const la=S.tag('Apexification',{x:540-X0*s,y:1130,size:36,color:'orange',ink:'night',order:28}).from(ic+.05,{s:.4,a:0},.4,'back'),lb=S.tag('Regeneration',{x:540+X0*s,y:1130,size:36,color:'sky',order:28}).from(ic+.15,{s:.4,a:0},.4,'back');
  // tape: 128 px per year, ends at 7.3
  const yp=128,x0=70,tw=7.3*yp,tape=S.paper(G.rect(x0,1172,tw,62),{color:'cream',to:'#e4d6b2',order:24,lift:12,thick:3,dir:'right',rough:.6,paint:c=>{c.fillStyle='#14213f';c.textAlign='center';c.textBaseline='alphabetic';for(let i=1;i<=7;i++){c.fillRect(x0+i*yp-1.5,1172,3,16);c.font=font(36,700);c.fillText(String(i),x0+i*yp,1224)}for(let i=0;i<30;i++)c.fillRect(x0+i*yp/4-1,1172,2,8)}});
  const roll=S.paper(G.add(G.ellipse(0,0,38),G.ellipse(0,0,13)),{x:x0,y:1203,color:'#efe3c4',to:'#c9b88e',order:25,lift:14,thick:4,px:0,py:0});
  const D7=fw-lo+.1;tape.set(-1,{wipe:0}).show(lo-.1).to(lo-.1,{wipe:1},D7,'sine');roll.from(lo-.35,{s:0},.3,'back').to(lo-.1,{x:x0+tw,rot:900,s:.62},D7,'sine');S.sfx(lo,'slide',.8);
  const yr=S.counter({x:172,y:1285,size:92,dp:1,color:'yellow',order:26}).from(lo-.1,{a:0,s:.5},.35,'back').to(lo-.1,{v:7.3},D7,'sine'),yl=S.text('years, median',{x:392,y:1294,size:44,weight:600,color:'enamel',order:26}).from(lo+.2,{a:0,x:'-=30'},.4);
  lit.to(li+.35,{a:.5},.5).to(rn-.2,{a:0},.4);
  Q.to(fw-.1,{rot:-4},.25,'io').to(fw+.18,{rot:5},.25,'io').to(ls-.12,{rot:-11,y:40,x:X0+14},.75,'bounce');S.sfx(ls,'thud',.7);L.sway({rot:.5,period:3});
  const dc=die({x:540,y:985,order:29});dc.from(rn-.62,{y:'-=420',rot:-260},.6,'bounce');S.sfx(rn-.2,'tap',.7);
  const sl=S.paper(G.strip([[-92,92],[92,-92]],24),{color:'red',to:'#c23d42',lift:14,thick:4,x:540,y:985,order:30,px:0,py:0,dir:'right'}).set(-1,{wipe:0}).to(rn+.05,{wipe:1},.28,'out');S.sfx(rn+.05,'tear',.8);
  J3.exit(out,{y:'-=760'},.5,'in');[la,lb,tape,roll,yr,yl].forEach(n=>n.exit(out,{y:'+=420'},.45,'in'));[dc,sl].forEach(n=>n.exit(out,{a:0,s:.3},.3))}

 // ------------------------------------------------------------------ beat 8: thirty trials, one unawarded rosette
 {const t=B.b8.t0,co=at('b8','Cochrane'),rv=at('b8','review'),nm=at('b8','name'),be=at('b8','best'),tr=at('b8','treatment'),out=Math.max(B.b9.t0-.5,Math.min(B.b8.t1-.15,B.b9.t0-.2));
  const cx=540,cy=1330,cardp=S.paper(G.rrect(-37,-610,74,300,9),{color:'cream',to:'#e2d5b4',thick:3,res:1.3,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-26,-594,52,14);c.fillStyle='rgba(42,84,160,.34)';for(let i=0;i<8;i++)c.fillRect(-26,-566+i*18,[52,48,52,38,50,52,44,30][i],7);c.strokeStyle='rgba(20,33,63,.22)';c.lineWidth=2;c.strokeRect(-36,-609,72,298)}});cardp.t1=-1;
  const fan=[];for(let i=0;i<30;i++){const n=S.paper(cardp.shape,{x:cx,y:cy,px:0,py:0,lift:9,order:12+i*.01});n.bake=()=>cardp.bake();const a=-72+i*144/29;n.set(-1,{rot:a});n.from(t-.1,{rot:-72,y:'+=520'},.55,'soft');n.k.rot=[{t:-1e9,d:0,a:-76,b:-76,e:E.lin}];n.to(co-.35+i*.022,{rot:a},.55,'back').to(out-.1,{rot:0},.35,'io').to(out-.1,{lift:i<29?.5:10},.3,'io').exit(out+.2,{y:'+=700'},.4,'in');if(i<29)n.t1=out+.26;fan.push(n)}S.sfx(co-.2,'flip',.9);S.sfx(co+.2,'flip',.6);
  const hub=S.paper(G.ellipse(cx,cy+10,228),{color:'#1b2540',to:'#101a33',order:14,lift:22,thick:4});hub.from(t-.1,{y:'+=420'},.6,'soft').exit(out,{y:'+=420'},.4,'in');
  const n1=S.text('30',{x:cx,y:1200,size:150,color:'yellow',order:15}).from(co,{s:.4,a:0},.45,'back').exit(out-.05,{a:0},.2),n2=S.text('trials',{x:cx,y:1290,size:46,weight:600,color:'enamel',order:15}).from(co+.15,{a:0,y:'+=20'},.35).exit(out-.05,{a:0},.2);S.sfx(co+.1,'pop',.5);
  const a=tooth(PM,{x:200,y:1112,s:.92,fill:'gp',res:1.3}),b=tooth(PM,{x:880,y:1112,s:.92,fill:'patch',res:1.3});a.o.order=b.o.order=18;
  [a,b].forEach((n,i)=>{n.from(t+.02+i*.1,{y:'+=700'},.6,'soft').sway({rot:.8,period:4,phase:i*.4}).exit(out+i*.05,{y:'+=700'},.45,'in')});
  // rosette
  const ro=S.group({x:540,y:420,order:22}),face=S.group({y:392});
  face.add(S.paper('M-46 50 L-92 214 L-52 190 L-26 226 L8 70Z',{color:'#d99a1f',to:'#b57a14',lift:12,thick:3}),S.paper('M46 50 L92 214 L52 190 L26 226 L-8 70Z',{color:'#e7ad35',to:'#c2851b',lift:12,thick:3}),
   S.paper(G.star(0,0,92,112,22),{color:'#ffd257',to:'gold2',lift:20,thick:6,paint:c=>{c.strokeStyle='rgba(143,92,34,.4)';c.lineWidth=3;for(let i=0;i<44;i++){const q=i/44*6.283;c.beginPath();c.moveTo(66*Math.cos(q),66*Math.sin(q));c.lineTo(104*Math.cos(q),104*Math.sin(q));c.stroke()}}}),
   S.paper(G.ellipse(0,0,66),{color:'cream',lift:6,thick:3,paint:c=>{c.fillStyle='#14213f';c.textAlign='center';c.font=font(92,800);c.fillText('1',0,33)}}));
  ro.add(goldLine([[0,-160],[0,300]],4,{lift:2}),face);
  ro.from(rv-.15,{y:'-=520'},.55,'soft');S.sfx(rv,'whoosh',.6);
  ro.to(nm-.25,{x:300},.55,'io').to(nm-.25,{rot:16},.3,'out').to(nm+.05,{rot:-7},.3,'io').to(nm+.3,{rot:0},.2).to(be-.15,{x:780},.62,'io').to(be-.15,{rot:-18},.3,'out').to(be+.18,{rot:8},.32,'io').to(tr-.05,{x:540},.45,'io').to(tr-.05,{rot:0},.5,'spring');
  face.to(tr+.4,{flip:88},.35,'in');ro.exit(tr+.55,{y:'-=520'},.45,'in');S.sfx(tr+.4,'flip',.7)}

 // ------------------------------------------------------------------ beat 9: healing first
 const X9=322;
 {const t=B.b9.t0,he=at('b9','healing'),sy=at('b9','symptoms'),bo=at('b9','bone'),bk=at('b9','back'),te=at('b9','test'),th3=at('b9','third'),out=B.b10.t0-.15,s9=1.13,y9=972;
  // reset the hero behind the scenes: healed canal, dark lesion
  const q=t-.6;hp.patch.parts.fib.concat(hp.patch.parts.nerve).forEach(n=>n.to(q,{reveal:1},.01));hp.patch.parts.base.to(q,{wipe:1},.01);hp.patch.parts.bone.forEach(n=>n.to(q,{s:1,rot:0},.01));hp.patch.parts.cem.forEach(n=>n.to(q,{wipe:1},.01));H.tip(q,.5,.01);
  heal.forEach(n=>n.set(-1,{s:0}));les.to(q,{s:1},.01);
  J.to(q,{x:X9,y:y9+900,s:s9},.01).to(t-.08,{y:y9},.7,'soft');S.sfx(t-.05,'slide',.6);
  inflamed.to(t+.2,{a:.75},.5);for(let u=t+.8;u<sy-.3;u+=.7)inflamed.to(u,{a:.45},.35,'sine').to(u+.35,{a:.8},.35,'sine');
  // three goals in order
  const row=(i,n,l,c,ink)=>{const g=S.group({x:806,y:826+i*168,order:24}),mk=(col,k)=>S.paper(G.rrect(-212,-72,424,144,24),{color:col,to:mix(col,'night',.08),lift:18,thick:5,rough:.5,paint:x=>{x.fillStyle=k;x.textBaseline='alphabetic';x.font=font(104,700);x.fillText(n,-184,37);x.font=font(42,700);const L=l.split('\n');L.forEach((w,j)=>x.fillText(w,-92,L.length>1?-10+j*48:15))}});const off=mk('#27365a','#dfe6f2'),on=mk(c,ink);g.add(off,on);on.t0=1e9;g.on=on;g.from(t+.1+i*.13,{x:'+=460'},.55,'soft');g.exit(out+i*.05,{x:'+=460'},.4,'in');return g};
  const g1=row(0,'1','Bone heals,\nno symptoms','#f4c14e','#141b2c'),g2=row(1,'2','More root','#f4c14e','#141b2c'),g3=row(2,'3','Pulp test','#cfdff5','#141b2c');
  g1.on.from(he,{sy:.1},.4,'back');g1.to(he,{s:1.07},.35,'back');S.sfx(he,'pop',.8);
  inflamed.to(sy-.05,{a:0},.7,'io');les.to(sy,{s:.94},.5);
  heal.forEach((n,i)=>{const u=bo-.15+[0,.38,.72][n.ring]+(i%7)*.045,b=G.bbox(n.shape),dx=b.x+b.w/2,dy=b.y+b.h/2-226;n.set(u-.01,{x:dx*.9,y:dy*.9,rot:(i%2?1:-1)*50}).to(u,{s:1,x:0,y:0,rot:0},.45,'back')});S.sfx(bo,'tap',.8);S.sfx(bo+.4,'tap',.7);S.sfx(bo+.75,'thud',.6);les.to(bo+.95,{s:.3},.3);
  const q2=px(113,-214,s9,X9,y9);probe.to(t,{x:q2.x+700,y:q2.y-280},.01).to(te-.75,{x:q2.x+14,y:q2.y+2},.62,'out').to(te-.05,{x:q2.x+2},.1).to(te+.08,{x:q2.x+18},.2);S.sfx(te,'tick',.8);
  halo.to(te-.02,{a:.5},.2,'out').to(te+.4,{a:0},.6);g3.on.from(th3-.02,{sy:.1},.35,'back');S.sfx(th3,'tap',.6);
  probe.to(out-.1,{x:'+=800',y:'-=320'},.45,'in');probe.o.order=30}

 // ------------------------------------------------------------------ beat 10: the take-home picture
 {const t=B.b10.t0,he=at('b10','healing'),ro=at('b10','root'),dp=at('b10',"don't"),pr=at('b10','promise'),pu=at('b10','pulp');
  J.to(t-.1,{x:470,s:1.2,y:990},.95,'io');
  J.to(he+.02,{y:1000},.12,'out').to(he+.14,{y:990},.45,'bounce');S.sfx(he,'thud',.5);
  heal.forEach((n,i)=>n.to(he+n.ring*.05,{s:1.12},.14,'out').to(he+.14+n.ring*.05,{s:1},.4,'bounce'));
  H.tip(ro-.15,1,.7);S.sfx(ro,'slide',.8);
  heal.forEach(n=>n.to(he+.7+n.ring*.12,{a:0},.7,'sine'));les.to(he+.3,{s:0},.05);
  // the promised pulp comes back, does not fit, folds and leaves
  const g=S.group({x:842,y:990,s:1.2,order:26}),p=pulpSheet(PM,{lift:26,thick:4,res:1.7,px:0,py:0});g.add(p);p.sway({rot:1.4,period:3});
  g.from(ro+.35,{x:'+=420',rot:18},.8,'soft').to(pr-.2,{x:592,rot:-3},.42,'in').to(pr+.22,{x:775,rot:9},.5,'back').to(pu+.05,{sx:.12,rot:12},.4,'in').exit(pu+.45,{x:1240,y:'+=120',rot:40},.45,'in');S.sfx(pr+.2,'tap',.9);
  H.to(pr+.2,{x:-9,rot:-1.2},.08,'out').to(pr+.28,{x:0,rot:0},.5,'spring');S.sfx(pu+.2,'flip',.7);
  J.to(pu+.45,{x:540,s:1.24,y:1000},1.3,'io');
  const gl=S.glow({x:0,y:60,r:230,color:'gold'}).set(-1,{a:0}).to(pu+.5,{a:.4},.7).sway({y:6,period:3});H.add(gl);
  S.coverAt=ro+1.25<pr-.06?ro+1.25:pr-.08;S.coverCam={s:1.06,x:0,y:60}}

 // camera: gentle drifts, back to rest for data
 S.cam.to(.2,{s:1.03},2.6,'sine').to(B.b1.t1-.1,{s:1},.8);S.cam.to(at('b2','nerve'),{s:1.05,y:10},2.6,'sine').to(B.b3.t0-.2,{s:1,y:0},1);
 S.cam.to(at('b10','healing'),{s:1.03},2.5,'sine');
};
