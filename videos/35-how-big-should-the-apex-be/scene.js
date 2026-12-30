const M=require('../kit2/material.js');
module.exports=(S,T)=>{
const {K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font,createCanvas,lit}=T,{cut,hole,line,dot,free}=lit;
const B=S.B,at=(b,w,n)=>S.at(b,w,n),R=Math.PI/180;
S.world('house',{gx:900,gy:430});S.dust({n:12});S.opts.frame=false;S.opts.glowAt=[540,840];

// ---------- hand tools ----------
const pth=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
const kOf=c=>{const m=c.getTransform();return Math.hypot(m.a,m.b)||1};
// letters cut into the stone: the shadow of the edge falls into them, the lower lip catches the light
function carve(c,t,x,y,z,{color='#2a1a0c',to='#54331a',depth=5,w=800,al='center',lip='rgba(255,246,214,.75)',max}={}){
 while(max&&measure(t,z,w)>max)z--;const k=kOf(c),W=measure(t,z,w)+40,H=z*1.5,cw=Math.ceil(W*k),ch=Math.ceil(H*k),mk=()=>{const q=createCanvas(cw,ch);return[q,q.getContext('2d')]},x0=al==='center'?x-W/2:x-20,y0=y-z*1.1;
 const wr=(q,f)=>{q.setTransform(k,0,0,k,0,0);q.font=font(z,w);q.textAlign='left';q.textBaseline='alphabetic';q.fillStyle=f;q.fillText(t,20,z*1.1);q.setTransform(1,0,0,1,0,0)};
 const[m,mc]=mk();wr(mc,'#000');mc.globalCompositeOperation='source-in';const g=mc.createLinearGradient(0,0,0,ch);g.addColorStop(.1,color);g.addColorStop(.9,to);mc.fillStyle=g;mc.fillRect(0,0,cw,ch);
 const[inv,ic]=mk();ic.fillStyle='#000';ic.fillRect(0,0,cw,ch);ic.globalCompositeOperation='destination-out';wr(ic,'#000');
 mc.globalCompositeOperation='source-atop';mc.shadowColor='rgba(6,3,10,.95)';mc.shadowBlur=depth*1.2*k;mc.shadowOffsetX=depth*.55*k;mc.shadowOffsetY=depth*.9*k;mc.drawImage(inv,0,0);
 const[l,lc]=mk();wr(lc,'#000');lc.globalCompositeOperation='source-in';lc.fillStyle=lip;lc.fillRect(0,0,cw,ch);
 c.save();c.drawImage(l,x0+1.5,y0+2.1,W,H);c.drawImage(m,x0,y0,W,H);c.restore();return z}
// letters standing proud of the sheet
function proud(c,t,x,y,z,{color='#fffaf0',to,edge='#7a5a20',th=5,w=800,al='center',lift=8,max}={}){while(max&&measure(t,z,w)>max)z--;const k=kOf(c);c.save();c.font=font(z,w);c.textAlign=al;c.textBaseline='alphabetic';c.shadowColor='rgba(4,8,26,.55)';c.shadowBlur=lift*1.7*k;c.shadowOffsetX=lift*.5*k;c.shadowOffsetY=lift*k;c.fillStyle=edge;c.fillText(t,x+th*.45,y+th);c.shadowColor='transparent';for(let i=th;i>0;i-=.7)c.fillText(t,x+i*.45,y+i);const g=c.createLinearGradient(0,y-z*.75,0,y);g.addColorStop(0,color);g.addColorStop(1,to||mix(color,edge,.22));c.fillStyle=g;c.fillText(t,x,y);c.restore();return z}

// ---------- the file: a square blank, twisted, drawn slice by slice as folded paper facets ----------
const STEELS=(()=>{const a=[];for(let i=0;i<=24;i++){const u=i/24;a.push(u<.35?mix('#26344f','#6f84a6',u/.35):u<.7?mix('#6f84a6','#c3d0e2',(u-.35)/.35):mix('#c3d0e2','#ffffff',(u-.7)/.3))}return a})();
function twist(c,{L,w,pitch=.74,ph=.6,tip=2.4,lines=true,ramp=STEELS,dy=.8}){let th=ph;const e=[[],[],[],[]],Wt=y=>w(y)*Math.min(1,.08+.92*Math.pow(clamp(y/(w(0)*tip)),.8));
 for(let y=0;y<L;y+=dy){const W=Wt(y);th+=dy/(pitch*2*w(y))*Math.PI/2;for(let i=0;i<4;i++){const a=th+i*Math.PI/2,m=a+Math.PI/4;if(Math.sin(a)>-.02)e[i].push([Math.cos(a)*W,-y,a]);else e[i].push(null);if(Math.sin(m)<=.01)continue;const x1=Math.cos(a)*W,x0=Math.cos(a+Math.PI/2)*W,lx=-.66,lz=.75,d=clamp(Math.cos(m)*lx+Math.sin(m)*lz),q=Math.round(clamp(Math.pow(d,1.9)*1.06)*24);if(x1-x0<=.05)continue;c.fillStyle=ramp[q];c.fillRect(x0,-y-dy,x1-x0,dy+.7)}}
 if(lines){c.lineCap='round';c.lineJoin='round';for(const l of e){let seg=[];const flush=()=>{if(seg.length>3){const W=w(-seg[0][1]);c.lineWidth=Math.max(.8,W*.075);c.strokeStyle='rgba(18,28,52,.55)';c.beginPath();seg.forEach(([x,y],i)=>i?c.lineTo(x+W*.05,y+W*.03):c.moveTo(x+W*.05,y+W*.03));c.stroke();c.lineWidth=Math.max(.7,W*.055);c.strokeStyle='rgba(255,255,255,.95)';c.beginPath();seg.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}seg=[]};for(const p of l){if(p)seg.push(p);else flush()}flush()}}}
// handle of a hand file, standing on y0 and going up H; the little square is the ISO sign for a K-file
function handle(c,{y0,H=230,HW=52,col='#1f9a93',label,ls}){const lt=(v,k)=>mix(v,'#ffffff',k),dk=(v,k)=>mix(v,'#04121c',k),y=v=>y0-v*H,hw=v=>v<.05?HW*.55:v<.13?lerp(HW*.55,HW*.93,(v-.05)/.08):v<.9?HW*(.97-.17*Math.sin((v-.13)/.77*Math.PI)):HW*lerp(.97,.72,((v-.9)/.1)**2),l=[],r=[];for(let v=0;v<=1.0001;v+=.02){l.push([-hw(v),y(v)]);r.push([hw(v),y(v)])}
 cut(c,[[...l,...r.reverse()]],{color:col,cyl:'x',lift:0,rough:.4,th:4});const n=8;for(let i=0;i<n;i++){const v=.17+i*.058,q=hw(v)+HW*.045,t=H*.036;cut(c,G.rrect(-q,y(v)-t,q*2,t,t/2),{color:lt(col,.07),cyl:'x',lift:2.6,rough:.3});line(c,[[-q+4,y(v)-t-1.2],[q-4,y(v)-t-1.2]],{color:dk(col,.7),w:1.6,a:.5})}
 const a=y(.945),b=H*.25,W=(hw(.8)-HW*.1)*2;cut(c,G.rrect(-W/2,a,W,b,HW*.16),{color:lt(col,.86),to:lt(col,.62),lift:2.4,rough:.3});c.strokeStyle=dk(col,.35);c.globalAlpha=.45;c.lineWidth=1.6;c.beginPath();c.roundRect(-W/2+4,a+4,W-8,b-8,HW*.12);c.stroke();c.globalAlpha=1;
 if(label)lit.txt(c,label,0,a+b*.76,ls||b*.78,{color:dk(col,.8),w:800,press:false});else{const q=b*.44;c.save();c.translate(0,a+b/2);c.strokeStyle=dk(col,.72);c.lineWidth=q*.17;c.strokeRect(-q/2,-q/2,q,q);c.restore()}
 cut(c,G.rrect(-HW*.62,y(1)-1,HW*1.24,H*.03,4),{color:lt(col,.2),cyl:'x',lift:1.4,rough:.2});cut(c,G.rrect(-HW*.56,y0-H*.05,HW*1.12,H*.05,3),{color:'steel',cyl:'x',lift:1.6,rough:.2});cut(c,G.rrect(-HW*.42,y0-2,HW*.84,H*.035,3),{color:'steel',cyl:'x',lift:1.2,rough:.2})}
const stopper=(c,y,W,H,col='#e5604d')=>{const lt=mix(col,'#ffffff',.35),dk=mix(col,'#2a0610',.4);cut(c,G.rrect(-W/2,y-H/2,W,H,H*.34),{color:col,cyl:'x',lift:3,rough:.3,th:3});cut(c,G.rrect(-W/2+2,y-H/2-1,W-4,H*.3,H*.15),{color:lt,cyl:'x',lift:1,rough:.2});cut(c,[[[-W*.09,y+H/2+1],[0,y-H*.08],[W*.09,y+H/2+1]]],{color:dk,lift:0,rough:0,rim:.4})};
// whole file as one drawing: tip 0,0, L = length of the metal
function fileArt(c,{L=640,w0=7,w1=25,HW=52,H=250,col='#1f9a93',cutTo=.74,label,ls,stop=1,pitch=.74}={}){const w=y=>lerp(w0,w1,clamp(y/L/cutTo)),Lc=L*cutTo;
 c.save();const g=c.createLinearGradient(-w1,0,w1,0);[[0,'#5b6f91'],[.14,'#a9bad2'],[.3,'#ffffff'],[.44,'#d3deec'],[.62,'#8fa3c0'],[.84,'#50648a'],[1,'#33456a']].forEach(([o,v])=>g.addColorStop(o,v));c.fillStyle=g;c.beginPath();c.moveTo(-w1*.72,-Lc+14);c.lineTo(-w1*.95,-Lc-22);c.lineTo(-w1*.95,-L-4);c.lineTo(w1*.95,-L-4);c.lineTo(w1*.95,-Lc-22);c.lineTo(w1*.72,-Lc+14);c.fill();for(const u of[.82,.86,.90]){c.fillStyle='rgba(20,33,63,.6)';c.fillRect(-w1*.95,-L*u,w1*1.9,2.6);c.fillStyle='rgba(255,255,255,.7)';c.fillRect(-w1*.95,-L*u+2.6,w1*1.9,1.4)}
 twist(c,{L:Lc,w,pitch});c.restore();handle(c,{y0:-L,H,HW,col,label,ls});if(stop)stopper(c,-L+14,HW*1.5,HW*.44)}
const g0=n=>Object.getPrototypeOf(n).get,track=(n,o)=>{for(const p in o)n.k[p]=[{t:-1e9,d:0,a:o[p],b:o[p],e:E.lin}];return n};
// ---------- the last millimetres of a root, very close: outer half width hw(Y), canal half width cw(Y), narrowest at YC, end at YE ----------
function rootTip(){
 const YE=960+172*1.5,hw=Y=>300*Math.pow(Math.max(0,1-Math.pow(clamp(((Y-960)/1.5+400)/572),2.7)),.6),YC=1106,yOut=X=>{let a=300,b=YE;for(let i=0;i<26;i++){const m=(a+b)/2;hw(m)>Math.abs(X-540)?a=m:b=m}return a};
 const cw=Y=>Y<YC?27+58*Math.pow((YC-Y)/800,.72):27+20*Math.pow((Y-YC)/110,1.3),ax=Y=>Y<YC?0:34*Math.pow((Y-YC)/112,1.6),wf=(n,d)=>[26,34,42][n]+.05*d;
 // canal outline, ending on the root surface
 const can=(w,k=0)=>{const l=[],r=[];for(let Y=300;Y<=YE;Y+=6){const a=540+ax(Y)-w(Y)-k,b=540+ax(Y)+w(Y)+k;if(Math.abs(a-540)<hw(Y)+1)l.push([a,Y]);if(Math.abs(b-540)<hw(Y)+1)r.unshift([b,Y])}const A=l[l.length-1][0],Z=r[0][0],m=[];for(let i=0;i<=16;i++){const X=lerp(A,Z,i/16);m.push([X,yOut(X)+2])}return[[...l,...m,...r]]};
 const O=d=>{const l=[],r=[];for(let Y=300;Y<=YE;Y+=Y>YE-60?3:8){const u=(YE-Y)/170,y=Y-(u<1?d*(1-u):0),w=Math.max(0,hw(Y)-d);l.push([540-w,y]);r.unshift([540+w,y])}return[[...l,...r]]};
 const root=S.paper(O(0),{color:'#c79a5c',lift:7,thick:3,plies:0,rim:.8,rough:.6,res:1.2,tex:.35,paint:c=>{const r=rng(7),g=c.createLinearGradient(0,400,0,YE);g.addColorStop(0,'#e2c08a');g.addColorStop(1,'#c09558');c.fillStyle=g;c.fillRect(100,280,900,1000);
  const Dc=Y=>lerp(18,46,Math.pow(clamp((Y-500)/700),1.6)),OC=u=>{const l=[],q=[];for(let Y=300;Y<=YE;Y+=Y>YE-60?3:8){const d=Dc(Y)*u,k=(YE-Y)/170,y=Y-(k<1?d*(1-k):0),w=Math.max(0,hw(Y)-d);l.push([540-w,y]);q.unshift([540+w,y])}return[[...l,...q]]};
  for(const u of[.4,.72])M.lines(c,OC(u),{color:'#7a5224',w:1.5,a:.2});
  // dentin: four sheets stepping down toward the canal
  const DP=t=>{const l=[],q=[];for(let Y=300;Y<=YE-Dc(YE);Y+=5){const w=lerp(hw(Y+Dc(YE)*clamp((Y-900)/250))-Dc(Y),cw(Y)+16,t);l.push([540+ax(Y)*t-Math.max(0,w),Y]);q.unshift([540+ax(Y)*t+Math.max(0,w),Y])}return[[...l,...q]]};
  hole(c,DP(0),{color:'#fbe9c2',to:'#e6bf7e',depth:11,rough:.6});hole(c,DP(.3),{color:'#f1d39a',to:'#d6a660',depth:11,rough:.8});hole(c,DP(.58),{color:'#e2b873',to:'#be8a47',depth:11,rough:.8});hole(c,DP(.82),{color:'#d2a05a',to:'#a87436',depth:11,rough:.7});
  const T1=[],T2=[];for(let Y=310,i=0;Y<YE-60;Y+=5.6,i++)for(const d of[-1,1]){const up=lerp(8,64,clamp((Y-700)/400)),e=hw(Y-up*.2)-Dc(Y),a=cw(Y)+14;if(e-a<20)continue;const p=[];for(let j=0;j<=9;j++){const u=j/9;p.push([540+ax(Y)*(1-u)+d*lerp(a,e,u),Y-up*u*u+Math.sin(u*6.28)*(e-a)*.03+(r()-.5)])}(i%2?T1:T2).push(p)}
  M.lines(c,T1,{color:'#74451a',w:1.9,a:.4,taper:.5});M.lines(c,T2,{color:'#fff4d8',w:1.7,a:.5,taper:.5});M.cut(c,can(cw,14),{color:'#fff1d0',to:'#e8c78e',lift:6,rough:.6,rim:1.3})}});
 const lumen=w=>S.paper(can(w),{color:'#2b110d',lift:0,thick:0,rim:0,shadow:0,plies:0,rough:.4,res:1.1,seed:11,paint:c=>{const g=c.createLinearGradient(440,0,640,0);g.addColorStop(0,'#1a0907');g.addColorStop(.5,'#4a2219');g.addColorStop(1,'#25100c');c.fillStyle=g;c.fillRect(300,280,500,1000);const r=rng(4);for(let i=0;i<240;i++){c.fillStyle=r()>.6?'rgba(190,132,80,.34)':'rgba(110,60,42,.7)';c.beginPath();c.ellipse(430+r()*220,300+r()*930,2+r()*6,1.6+r()*4,r()*3,0,7);c.fill()}M.hole(c,can(w),{color:'rgba(0,0,0,0)',depth:16,rough:.4})}});
 const mfile=(w0,k,L=880)=>free(S,[-(w0+L*k)-8,-L,w0+L*k+8,6],c=>twist(c,{L,w:y=>w0+y*k,pitch:.27,tip:.8,ph:.3}),{x:540,y:YC-2,lift:16,res:1.15,tex:.45});
 return{root,O,lumen,mfile,cw,wf,can,YC,YE,hw,ax}}
// a camera of its own for one group: view(t, point looked at, zoom)
const rig=(g,cx,cy,s,X=540,Y=1010)=>{track(g,{cx,cy,ls:Math.log(s),ox:0,oy:0});const G1=g0(g),z=t=>Math.exp(G1.call(g,'ls',t));g.get=(p,t)=>p==='s'?z(t):p==='x'?X+G1.call(g,'ox',t)-z(t)*G1.call(g,'cx',t):p==='y'?Y+G1.call(g,'oy',t)-z(t)*G1.call(g,'cy',t):G1.call(g,p,t);g.view=(t,cx,cy,s,d=.8,e='io')=>g.to(t,{cx,cy,ls:Math.log(s)},d,e);return g};
// ================= one picture for the whole video: the last millimetres of a root in its bone =================
// Every view is this root with its canal, file, filling and lesion. Trials sit in warm bone, cohorts in blue.
const off=n=>{S.nodes=S.nodes.filter(m=>m!==n);return n},twin=(n,o={})=>{const m=S.paper(n.shape,{...n.o,...o});m.px=n.px;m.py=n.py;m.bake=()=>n.bake();return m};
const RT=rootTip(),{YC,YE}=RT,R0=150,FO=[566,YE],LY=R0*.52,COOL='#9fb7e6',W0=[27,33,40,48,56,64,72];
// half width of the canal after n sizes past the first file that binds; it ends in a small stop just short of the foramen
const half=n=>Y=>Y<=YC?Math.max(RT.cw(Y),W0[n]+.045*(YC-Y)):Y<YC+16?lerp(W0[n],RT.cw(Y),(Y-YC)/16):RT.cw(Y);
off(RT.root);const LUM=W0.map((_,n)=>off(RT.lumen(half(n)))),FIL=W0.map(w=>off(RT.mfile(w-1.5,.022))),LOOSE=off(RT.mfile(14,.018));
const BN=off(K.apex(S,{x:540,y:960,s:1.5,curve:0,w:1060,h:1000,pulp:'pdl',seed:19})),bone=BN.parts.bone;bone.o.res=1.35;
// healed means nothing is patched: the bone, its lamina dura and the ligament of the picture behind run on under the root tip
const heal=off(free(S,[FO[0]-6,FO[1]-6,FO[0]+6,FO[1]+6],()=>{},{lift:0,shadow:0}));
// a periapical lesion: an uneven hollow cut into the bone, a thin broken bone edge, granulation tissue in soft plies
function lesPaint(c,P,{seed=5,k=1,cx,cy,top=.45}={}){const b=G.bbox([P]),r=rng(seed);cx=cx??b.x+b.w/2;cy=cy??b.y+b.h*.62;const sc=(u,dx,dy,i)=>G.blob(cx+dx*b.w,cy+dy*b.h,b.w*.5*u,b.h*.34*u,{seed:seed+i,amp:.1});
 M.hole(c,[P],{color:'#9c3b45',to:'#63202c',depth:14*k,rough:.5});c.save();pth(c,[P]);c.clip();
 M.cut(c,sc(.86,-.03,0,1),{color:'#ab444d',to:'#983743',lift:4*k,rough:1.6,rim:.4});M.cut(c,sc(.62,.05,.04,2),{color:'#b8525a',to:'#a6424c',lift:4*k,rough:2,rim:.4});M.cut(c,sc(.36,-.02,.08,3),{color:'#c66267',to:'#b55158',lift:4*k,rough:2,rim:.5});
 // capillary loops: closed, round, few
 c.lineWidth=2.6*k;for(let i=0;i<(k<.7?3:9);i++){const a=r()*6.283,d=(.2+r()*.5),X=cx+Math.cos(a)*b.w*.4*d,Y=cy+Math.sin(a)*b.h*.3*d,q=(9+r()*10)*k;c.strokeStyle=i%3?'rgba(120,22,36,.6)':'rgba(72,96,176,.6)';c.beginPath();c.ellipse(X,Y,q,q*.62,r()*3,0,7);c.stroke()}
 for(let i=0;i<(k<.7?5:14);i++){const a=r()*6.283,d=Math.sqrt(r())*.62,X=cx+Math.cos(a)*b.w*.42*d,Y=cy+Math.sin(a)*b.h*.34*d,q=(2.6+r()*2.6)*k;c.fillStyle='rgba(70,12,24,.4)';c.beginPath();c.arc(X+k,Y+1.6*k,q,0,7);c.fill();c.fillStyle='#f6d2c6';c.globalAlpha=.8;c.beginPath();c.arc(X,Y,q,0,7);c.fill();c.globalAlpha=1}
 c.restore();
 // what is left of the socket wall: short pieces of bright bone along the edge
 const n=P.length,segs=[];let i=Math.floor(r()*8);while(i<n-6){const L=5+Math.floor(r()*9);segs.push(P.slice(i,Math.min(n,i+L)));i+=L+3+Math.floor(r()*7)}M.lines(c,segs,{color:'#fbe9c4',w:5*k,a:.9});M.lines(c,segs.map(s=>s.map(([x,y])=>[x+1.2*k,y+2.2*k])),{color:'#6b3a1c',w:1.2*k,a:.35})}
// the lesion of the close-up, in coordinates of the foramen: the root tip stands in its upper third, the ligament space widens into it on both sides
const LESP=G.smooth([[-240,-204],[-220,-150],[-208,-100],[-214,-52],[-238,-4],[-252,70],[-222,146],[-150,198],[-46,224],[62,206],[146,160],[194,92],[204,22],[186,-40],[164,-100],[168,-150],[188,-204],[60,-216],[-120,-220]],true)[0];
const LES=off(S.group({}));LES.add(off(free(S,[-280,-240,230,250],c=>lesPaint(c,LESP,{seed:5,cx:-30,cy:110}),{lift:0,shadow:0,res:1.5})));LES.kids.forEach(k=>off(k));
// scales about the foramen, so what is left of it always hangs on the root tip
const lesion=()=>{const g=S.group({x:FO[0],y:FO[1]}),q=S.group({x:0,y:0});for(const k of LES.kids)q.add(twin(k));g.add(q);return g};
// gutta-percha down to the stop
const gpS=n=>{const w=half(n),l=[],r=[],m=[],e=W0[n]-1;for(let Y=300;Y<=YC-8;Y+=8){l.push([540-w(Y)+1,Y]);r.unshift([540+w(Y)-1,Y])}for(let i=1;i<12;i++){const a=Math.PI*(1-i/12);m.push([540+Math.cos(a)*e,YC-8+Math.sin(a)*e*.32])}return[[...l,...m,...r]]};
const GPS=W0.map((_,n)=>off(S.paper(gpS(n),{color:'#f58b3c',to:'#c9551a',lift:4,thick:0,rim:.9,plies:0,rough:.4,res:1.15,tex:.35,dir:'down',paint:c=>{const w=half(n);M.cut(c,G.offset(gpS(n),-W0[n]*.24),{color:'#ffa65e',to:'#e2722b',lift:4,rough:.3,rim:1.2});const p=u=>{const a=[];for(let Y=310;Y<YC-20;Y+=12)a.push([540+u*w(Y),Y]);return a};M.lines(c,[p(-.42)],{color:'#fff0d8',w:W0[n]*.13,a:.6});M.lines(c,[p(.22),p(.5)],{color:'#8c3f12',w:2.4,a:.4})}})));
// the live close-up: everything can move
function close({order,tint,lums=[0],s=1,cy=1060,X=540}={}){const g=S.group({order});rig(g,540,cy,s,X,1004);const b=S.group({x:540,y:960,s:1.5});b.add(twin(bone));g.add(b);if(tint)g.add(S.dyn(c=>{c.save();c.globalCompositeOperation='multiply';c.fillStyle=tint;c.fillRect(-250,215,1580,1490);c.restore()}));
 g.les=lesion();g.add(twin(heal),g.les,twin(RT.root));g.l={};for(const n of lums)g.add(g.l[n]=twin(LUM[n]));g.gp=n=>{const q=twin(GPS[n]);g.add(q);return q};g.f=n=>{const q=twin(n<0?LOOSE:FIL[n]);g.add(q);return q};return g}
const REST=YC-2,seat=(f,t,d=.28,y=REST)=>f.show(t-d).set(-1,{y:REST-860}).to(t-d,{y},d,'out'),pull=(f,t,d=.2)=>f.exit(t,{y:REST-900},d,'in'),widen=(g,n,t)=>g.l[n].from(t,{a:0},.06,'out');
// the same view, small and still: root and canal are one sheet, only the lesion and what is added to .v move
const put=(c,n,{sh=.6,lift=7}={})=>{const m=n.bake();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(sh&&m.sh&&m.sh[1]){const q=m.sh[1];c.save();c.globalAlpha*=sh;c.drawImage(q.c,m.x-q.p+lift*.5,m.y-q.p+lift,q.w,q.h);c.restore()}c.drawImage(m.face,m.x,m.y,m.w,m.h)};
function pane({x,y,w,h,k,ax=w/2,ay=h-285*k,n=0,gp=0,tint,order,rad=0,frame=0,res=1.3,fc='#fffaf0',lift=16,les=1}){const g=S.group({x,y,order,px:w/2,py:h/2}),box=(e=0)=>G.rrect(e,e,w-2*e,h-2*e,Math.max(.1,rad-e)),map=c=>{pth(c,box());c.clip();c.translate(ax,ay);c.scale(k,k);c.translate(-540,-YE)},o={x:ax-540*k,y:ay-YE*k,s:k};
 const back=free(S,[0,0,w,h],c=>{c.save();map(c);c.fillStyle='#b98a50';c.fillRect(-900,-900,3000,3600);c.save();c.translate(540,960);c.scale(1.5,1.5);put(c,bone,{sh:0});c.restore();if(tint){c.globalCompositeOperation='multiply';c.fillStyle=tint;c.fillRect(-900,-900,3000,3600);c.globalCompositeOperation='source-over'}put(c,heal,{sh:0});c.restore()},{lift,res,tex:.15}),
 front=free(S,[0,0,w,h],c=>{c.save();map(c);put(c,RT.root);put(c,LUM[n],{sh:0});if(gp)put(c,GPS[n],{lift:3});c.restore();if(frame)cut(c,[box()[0],box(frame)[0]],{color:fc,to:mix(fc,'ink',.14),lift:4,rough:.3,th:2})},{lift:0,shadow:0,res,tex:.15});
 const u=S.group(o);g.v=S.group(o);g.les=lesion();if(les!==1)g.les.set(-1,{s:les});u.add(g.les);g.add(back,u,front,g.v);return g}
// paper cards and plain words on them
const CREAMY={color:'#fff6e0',to:'#efdcb2'},BLUEY={color:'#2c5da6',to:'#183a74'},INK='#16274a',RUST='#a34a14';
const card=(x0,y0,w,h,o)=>S.paper(G.rect(x0,y0,w,h),{plies:0,lift:28,thick:7,rough:1.4,res:1,tex:.5,rim:1.2,...o});
const word=(t,x,y,size,color=INK,o={})=>S.text(t,{x,y,size,color,lift:4,sh:.35,...o});
const mark=(x,y,ok,s=1)=>free(S,[-50,-50,50,56],c=>{cut(c,G.ellipse(0,0,45),{color:'#fffaf0',to:'#dfe6f0',lift:0,rough:.5,th:5});cut(c,G.ellipse(0,0,37),{color:ok?'#2f8f5b':'#c23b2e',to:ok?'#1d6a40':'#8f241c',lift:2,rough:.4});cut(c,G.tf(G.svg(D[ok?'check':'cross']),{s:.29}),{color:'#fffdf6',to:'#e8edf5',lift:3,rough:.3})},{x,y,s,lift:12,res:1.7});
// a round window that opens from one point of the picture below it
function lens(order,r=0,x=540,y=1000){const g=S.group({order}),q=off(track(S.group({}),{r,cx:x,cy:y})),on=S.dyn((c,t)=>{const m=c.getTransform();c.restore();c.save();c.setTransform(m);c.beginPath();c.arc(q.get('cx',t),q.get('cy',t),Math.max(1,q.get('r',t)),0,7);c.clip();c.save()}),end=S.dyn(c=>{c.restore();c.restore();c.save()}),
 rim=S.dyn((c,t)=>{const v=q.get('r',t);if(v<4||v>900)return;const X=q.get('cx',t),Y=q.get('cy',t),w=Math.min(26,v*.12);c.shadowColor='rgba(4,8,26,.6)';c.shadowBlur=30;c.shadowOffsetY=14;c.lineWidth=w;c.strokeStyle='#a87428';c.beginPath();c.arc(X,Y,v+w/2,0,7);c.stroke();c.shadowColor='transparent';c.lineWidth=w*.5;c.strokeStyle='#f6d07a';c.beginPath();c.arc(X,Y,v+w*.45,0,7);c.stroke()});
 g.fill=(...k)=>{g.add(on,...k,end,rim);return g};g.q=q;return g}
// the infected lower first molar in its jaw: second premolar in front of it, second molar behind it
D.lowerMolarPulp=D.lowerMolarPulp.replace('C-92 -100 -98 -126 -94 -158 C-82 -142 -74 -128 -58 -122','C-92 -100 -100 -116 -92 -128 C-84 -136 -72 -128 -58 -123').replace('C74 -130 82 -142 96 -156 C100 -126 92 -98 86 -72','C72 -129 84 -137 92 -129 C100 -117 92 -98 86 -72');
const inP=(P,x,y)=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[p,q]=P[i],[u,v]=P[j];if(q>y!==v>y&&x<(u-p)*(y-q)/(v-q)+p)k=!k}return k};
function jawSet(order,tI){
 const JS=1.07,J0=[540,958],JG=S.group({x:J0[0],y:J0[1],order}),ww=1100,TT=[['premolar',-565,1,1,122],['premolar',-321,1,1,122],['lowerMolar',0,1,1,199],['lowerMolar',380,.9,.93,181]];
 const uOf=X=>{for(const[,x,,,h]of TT)if(Math.abs(X-x)<=h)return Math.abs(X-x)/h;const[p,x0]=X<0?[244,-687]:[340,561];return Math.abs((((X-x0)/p)%1+1)%1-.5)*2},crestY=X=>30-34*Math.pow(uOf(X),2.2),gumY=X=>-34-150*Math.pow(uOf(X),3.2);
 const OUT=TT.map(([k,x,sx,sy])=>G.svg(D[k])[0].map(([a,b])=>[a*sx+x,b*sy])),sock=d=>OUT.map(o=>[G.offset([o],d)[0].map(([a,b])=>[a,Math.max(b,d>12?crestY(a)+6:24)])]);
 const bg=S.paper(G.rect(-1000,-1150,2000,1330),{color:'#16306a',to:'#0c1838',plies:0,shadow:0,thick:0,res:.8,paint:c=>{const g=c.createLinearGradient(0,-1150,0,120);g.addColorStop(0,'#0a1634');g.addColorStop(.5,'#0d1c44');g.addColorStop(1,'#2f62ad');c.fillStyle=g;c.fillRect(-1020,-1170,2040,1370);for(let i=0;i<9;i++){const y=-430+i*46,p=[];for(let x=-1020;x<=1020;x+=20)p.push([x,y+34*Math.sin(x/150+i*.9)+12*Math.sin(x/61+i*2)]);M.cut(c,[[...p,[1020,240],[-1020,240]]],{color:mix('#0e1c42','#3a6cb6',i/8),to:mix('#0a1634','#2a569c',i/8),lift:10,rough:1.2,rim:.5})}}});
 const cp=[];for(let X=-ww;X<=ww;X+=14)cp.push([X,crestY(X)]);const BP=[[...cp,[ww,620],[-ww,620]]];
 const bone=S.paper(BP,{color:'#eed3a0',to:'#c99a5c',lift:16,thick:5,res:1.15,plies:0,tex:.35,paint:c=>{const g=c.createLinearGradient(0,0,0,620);g.addColorStop(0,'#f2dcae');g.addColorStop(1,'#d3a768');c.fillStyle=g;c.fillRect(-ww-20,-30,2*ww+40,680);
   const S1=sock(27).map(q=>q[0]);M.trabecle(c,BP,{seed:6,pitch:36,open:.9,strut:.2,keep:([x,y])=>y>crestY(x)+46&&!S1.some(P=>inP(P,x,y))});
   // cortical crest in three stepped sheets
   const X=[];for(let x=-ww-20;x<=ww+20;x+=14)X.push(x);const nz=noise1(9);[[44,'#dcb67c','#cda368',5],[31,'#ecd09c','#dfb981',5],[17,'#f7e6c2','#ecd09e',4]].forEach(([h,a,b,l],i)=>M.cut(c,[[...X.map(x=>[x,crestY(x)-4]),...X.slice().reverse().map(x=>[x,crestY(x)+h+nz(x/34+i*9)*h*.24])]],{color:a,to:b,lift:l,rough:.4,rim:1.1}));
   // lamina dura: a dense bright plate round every socket; the socket itself is a dark recess with a thin band of ligament
   sock(23).forEach(q=>M.cut(c,q,{color:'#e2be86',to:'#c89a5c',lift:6,rough:.5,rim:1.1}));sock(16).forEach(q=>M.cut(c,q,{color:'#fff3d6',to:'#f0d8a8',lift:4,rough:.4,rim:1.2}));sock(9.6).forEach(q=>M.hole(c,q,{color:'#4a2620',to:'#24100e',depth:9,rough:0}));
   c.save();c.beginPath();c.rect(-ww,25,2*ww,700);c.clip();M.lines(c,OUT.map(o=>{const q=G.offset([o],5.2)[0];return[...q,q[0]]}),{color:'#d98d7e',w:7});c.restore()}});
 const gp=[];for(let X=-ww;X<=ww;X+=10)gp.push([X,gumY(X)]);for(let X=ww;X>=-ww;X-=10)gp.push([X,64+10*Math.sin(X/60)-14*uOf(X)]);
 const gum=S.paper([gp],{color:'gum',to:mix('gum','pulp',.22),lift:12,thick:5,res:1.15,plies:0,tex:.35,paint:c=>{const X=[];for(let x=-ww-20;x<=ww+20;x+=9)X.push(x);const nz=noise1(17),band=(a,b,w=0)=>[[...X.map(x=>[x,gumY(x)+a]),...X.slice().reverse().map(x=>[x,b(x)+nz(x/26)*w])]];
   const gr=c.createLinearGradient(0,-180,0,80);gr.addColorStop(0,'#e59aa2');gr.addColorStop(1,'#a83f50');c.fillStyle=gr;c.fillRect(-ww-40,-240,2*ww+80,480);
   M.cut(c,band(-4,x=>gumY(x)*.25+34,3),{color:'#e79ca5',to:'#cf7583',lift:5,rough:.5,rim:1.2});const r=rng(8);for(let i=0;i<4200;i++){const x=lerp(-ww,ww,r()),t=r(),y=lerp(gumY(x)+16,gumY(x)*.25+30,t),k=1.1+r()*1.1;c.fillStyle='rgba(134,38,58,.3)';c.beginPath();c.ellipse(x,y,k*1.25,k,0,0,7);c.fill();c.fillStyle='rgba(255,232,230,.45)';c.beginPath();c.ellipse(x+.8,y+1.2,k*.9,k*.55,0,0,7);c.fill()}
   M.cut(c,band(-4,x=>gumY(x)+15,1.2),{color:'#f6bcbf',to:'#e795a0',lift:4,rough:.3,rim:1.3});M.lines(c,[X.map(x=>[x,gumY(x)+5.5])],{color:'rgba(255,244,240,.9)',w:2,a:.6})}});
 const teeth=TT.map(([kind,x,sx,sy],i)=>{const t=K.tooth(S,{kind,x,y:0,s:1,pulp:i===2?'pdl':'pulp'});if(sx!==1)t.set(-1,{sx,sy});return t}),T0=teeth[2];
 // the access cavity is open to the top; the chamber holds grey-brown debris
 T0.add(free(S,[-100,-312,104,40],c=>{M.hole(c,[[[-46,-279],[-30,-293],[-10,-302],[12,-303],[40,-299],[56,-283],[64,-276],[57,-121],[-41,-121]]],{color:'#1b3470',to:'#0c1838',depth:8,rough:.2});const r=rng(9);
   for(let i=0;i<20;i++){const x=i<14?(i%2?1:-1)*(54+r()*r()*30)+3:lerp(-70,76,r()),fl=-26+50*Math.pow(Math.abs(x-3)/82,2),y=fl-3-r()*r()*(i<14?30:60),a=3+r()*5;M.cut(c,G.blob(x,y,a,a*(.55+r()*.3),{seed:i+3,amp:.2}),{color:i%3?'#7d6a58':'#5c4a3e',to:i%3?'#5f4e41':'#42342c',lift:1.2,rough:.5,rim:.3})}},{lift:0,shadow:0,res:2.2}));
 // two lesions that are not twins: the mesial one larger, the distal one a small crescent round the apex
 const LP=[G.smooth([[-40,-42],[-58,0],[-66,44],[-42,90],[8,106],[56,82],[72,32],[58,-12],[40,-44],[0,-56]],true)[0],G.smooth([[-27,-24],[-39,6],[-28,36],[4,49],[36,34],[44,6],[32,-26],[0,-34]],true)[0]];
 const les=[[-105,326,0],[117,326,1]].map(([X,Y,i])=>free(S,[-80,-66,86,120],c=>lesPaint(c,LP[i],{seed:3+i*2,k:.5}),{x:X*JS,y:Y*JS,s:JS,lift:0,shadow:0,res:2.2}));
 const top7=S.group({x:0,y:0,s:JS}),low=S.group({x:0,y:0,s:JS});low.add(bone);top7.add(gum,...teeth);JG.add(bg,low,...les,top7);
 les.forEach((l,i)=>{l.from(tI+i*.12,{s:.4},.5,'back');for(let k=0;k<2;k++)l.to(tI+.6+i*.1+k*.7,{s:JS*1.09},.18,'out').to(tI+.78+i*.1+k*.7,{s:JS},.4,'sine')});
 // move the picture so that the tip of the near root lies on x,y at zoom s
 JG.tip=(t,x,y,s,d)=>JG.to(t,{x:x+112*s,y:y-349*s,s},d,'io');
 return{JG,T0,les,gum,jaw:{parts:{teeth}}}}

// ================= b1: the same large canal, healed in the trial, not in the cohorts =================
S.headline('b1',{sub:'Why trials and cohorts disagree'});
{const x=B.b2.t0-.36,tB=at('b1','Bigger'),tH=at('b1','healing'),tS=at('b1','A')-.16,tT=at('b1','trial')-.14,tY=at('b1','yes')-.1,tC=at('b1','cohorts')-.16,tN=at('b1','no')-.12,K1=.76,CY=1085;
 const V=close({order:20,lums:[0,1,3,5],s:1.06,cy:CY}),thin=V.f(0),fat=V.f(5),gp=V.gp(5);
 pull(thin,tB+.02,.16);seat(fat,tB+.5,.3);[1,3,5].forEach((n,i)=>widen(V,n,tB+.3+i*.08));S.sfx(tB+.22,'slide',.6);S.sfx(tB+.5,'thud',.8);V.to(tB+.5,{oy:9},.05,'out').to(tB+.55,{oy:0},.3,'back');
 fat.to(tB+.72,{y:'-=34'},.14,'io').to(tB+.86,{y:'+=34'},.14,'io');pull(fat,tH-.36,.2);gp.from(tH-.2,{wipe:0},.3,'soft');S.sfx(tH-.3,'slide',.4);
 V.les.to(tH+.02,{s:1.1},.16,'out').to(tH+.18,{s:1},.34,'sine');S.sfx(tH+.02,'pop',.4);
 // the picture splits in two
 V.to(tS,{ox:-270},.5,'io').view(tS,540,CY,K1,.5);
 const P=pane({x:540,y:540,w:600,h:920,k:K1,ax:270,ay:1004+(YE-CY)*K1-540,n:5,gp:1,tint:COOL,order:21,res:1.15}),bar=card(533,540,14,920,{color:'#fffaf0',to:'#e6d6ae',order:21.1,lift:16,rough:.5});
 P.from(tS,{x:1120},.5,'io');bar.from(tS,{x:580},.5,'io');S.sfx(tS,'whoosh',.6);
 const g1=S.group({x:270,y:712,order:22}),m1=mark(128,0,1),g2=S.group({x:810,y:712,order:22}),m2=mark(172,0,0);g1.add(S.tag('Trial',{x:-22,y:0,size:66,color:'gold'}),m1);g2.add(S.tag('Cohorts',{x:-22,y:0,size:66,color:'blue'}),m2);
 g1.from(tT,{y:'-=190'},.34,'back');g2.from(tC,{y:'-=190'},.34,'back');S.sfx(tT+.1,'tap',.6);S.sfx(tC+.1,'tap',.6);
 m1.from(tY,{s:.1,rot:-50},.36,'back');S.sfx(tY,'pop',.6);m2.from(tN,{s:.1,rot:-50},.36,'back');S.sfx(tN,'thud',.6);
 V.les.to(tY,{s:.02},.7,'io').hide(tY+.7);P.les.to(tN,{s:1.2},.16,'out').to(tN+.16,{s:1.08},.36,'back');
 V.to(x,{ox:-900},.4,'in').hide(x+.4);P.exit(x,{x:1130},.4,'in');bar.exit(x,{x:620},.4,'in');g1.exit(x,{x:-360},.4,'in');g2.exit(x,{x:1440},.4,'in');S.sfx(x,'whoosh',.5);
 S.coverAt=x-.03;S.coverCam={s:1.0,x:0,y:86};
}

// ================= b2 and b3: the trial, counted in real files =================
S.headline('b2',{sub:'Mandibular first molars at 1 year'});S.headline('b3',{sub:'Mandibular first molars at 1 year'});
{const e=B.b2.t0-.34,tr=at('b2','randomized')-.1,tl=at('b2','counted')-.02,tf=at('b2','first')-.06,tb=at('b2','binds'),t2=at('b2','Two')-.12,tp=at('b2','past',0)+.12,n48=at('b2','48%')-.12,th=at('b2','healed')-.1,
 t3=at('b3','three')-.04,n71=at('b3','71%')-.12,t6=at('b3','six')-.42,n92=at('b3','92%')-.1,tg=at('b3','though')-.14,tq=at('b3','past')-.1,ts=at('b3','statistically')-.1,x=B.b4.t0-.36;
 const J=jawSet(24,e+.5);J.JG.show(e).set(-1,{y:1840,s:.92}).to(e,{y:905},.5,'soft');S.sfx(e,'slide',.7);J.JG.tip(tr,540,1120,2.3,.72);S.sfx(tr+.1,'whoosh',.5);
 const LN=lens(25,0,540,1120),V=close({lums:[0,1,2,3,4,5,6],s:.98});LN.fill(V);LN.q.to(tr+.34,{r:1250},.6,'in');LN.show(tr+.3);J.JG.hide(tr+1);
 const gps={2:V.gp(2),3:V.gp(3),6:V.gp(6)},loose=V.f(-1),F=[0,1,2,3,4,5,6].map(n=>V.f(n));
 // too thin: it rattles and touches nothing
 seat(loose,tl+.16,.3);S.sfx(tl,'slide',.4);[[-11,-.5],[12,.6],[-10,-.5],[0,0]].forEach(([dx,ro],i)=>{loose.to(tl+.2+i*.1,{x:540+dx,rot:ro},.1,'sine');S.sfx(tl+.28+i*.1,'tick',.35)});pull(loose,tf-.12,.2);
 // the first one that touches both walls
 seat(F[0],tb-.12,.52,REST-26);F[0].to(tb-.1,{y:REST},.12,'in');S.sfx(tb-.5,'slide',.45);S.sfx(tb,'thud',.9);V.to(tb,{oy:8},.05,'out').to(tb+.05,{oy:0},.3,'back');
 V.add(S.dyn((c,t)=>{const u=t-tb;if(u<0||t>t2)return;const p=clamp(u/.5),k=clamp((t2-t)*6);c.lineCap='round';for(const d of[-1,1]){c.globalAlpha=k;const g=c.createLinearGradient(0,YC-96,0,YC);g.addColorStop(0,'rgba(255,205,80,0)');g.addColorStop(.4,'rgba(255,214,98,1)');g.addColorStop(1,'rgba(255,196,60,1)');c.strokeStyle=g;c.lineWidth=lerp(20,10,E.out(p));c.beginPath();c.moveTo(540+d*31,YC-92);c.lineTo(540+d*28,YC-8);c.stroke();c.globalAlpha=1}}));
 const lab=S.group({x:868,y:866,order:26}),ln=S.dyn((c,t)=>{const p=E.out(clamp((t-tf-.25)/.35));c.lineCap='round';for(const[o,f,w]of[[3,'rgba(8,14,40,.5)',7],[0,'#ffd45c',5]]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(-60,60+o);c.lineTo(lerp(-60,-290,p),lerp(60,140,p)+o);c.stroke()}});lab.add(ln,S.tag('First file\nthat binds',{x:0,y:0,size:52,color:'gold'}));lab.from(tf,{x:'+=420'},.36,'back');lab.exit(t2-.16,{x:'+=460'},.26,'in');S.sfx(tf+.1,'tap',.5);
 // the count and the result stand on one card
 const CX=858,C=S.group({order:27}),cd=card(634,540,560,920,CREAMY);C.add(cd,S.dyn(c=>{c.strokeStyle='#c8973f';c.globalAlpha=.6;c.lineWidth=3;c.beginPath();c.moveTo(654,560);c.lineTo(654,1450);c.stroke()}));C.from(t2-.2,{x:'+=560'},.42,'soft');S.sfx(t2-.1,'slide',.6);V.to(t2-.2,{ox:-228},.42,'soft');
 const q={},P={2:'48%',3:'71%',4:'80%',5:'85%',6:'92%'};for(let n=1;n<7;n++){q[n]=word('+'+n,CX,722,150,RUST);C.add(q[n])}const l1=word('sizes past the',CX,832,44),l2=word('file that binds',CX,884,44);C.add(l1,l2);const pc={};for(const n in P){pc[n]=word(P[n],CX-4,1044,170,INK);C.add(pc[n])}const hl=word('healed',CX,1186,78,INK);C.add(hl);
 l1.from(tp,{a:0},.2);l2.from(tp+.06,{a:0},.2);hl.from(th,{y:'+=40',a:0},.3,'back');
 const flip=(o,t,t1,d=.26)=>{o.from(t,d<.2?{s:.8,a:.3}:{s:.5,a:0},d,'back');if(t1)o.exit(t1-.06,{s:.8,a:0},.06,'in')},T={1:t2+.24,2:t2+.86,3:t3+.24,4:t6+.02,5:t6+.3,6:t6+.6};
 for(let n=1;n<7;n++){flip(q[n],T[n],T[n+1],n===4||n===5?.1:.26);const f=F[n];seat(f,T[n]+.02,n>3?.16:.24);widen(V,n,T[n]-.06);S.sfx(T[n]-.04,'slide',.45);S.sfx(T[n]+.02,'tap',.5);V.to(T[n]+.02,{oy:5},.04,'out').to(T[n]+.06,{oy:0},.16,'back')}
 pull(F[0],t2-.1,.18);for(const n of[1,4,5])pull(F[n],T[n]+.06,.1);pull(F[2],T[2]+.32,.2);pull(F[3],T[3]+.42,.2);pull(F[6],T[6]+.12,.18);
 // filled, then a year later: what is left of the lesion stands for the share not healed
 const rest={2:.72,3:.54,4:.45,5:.39,6:.28};gps[2].from(T[2]+.5,{wipe:0},.24,'soft').exit(t3-.12,{a:0},.1);gps[3].from(T[3]+.6,{wipe:0},.24,'soft').exit(t6-.24,{a:0},.1);gps[6].from(T[6]+.26,{wipe:0},.2,'soft');
 V.les.to(n48,{s:rest[2]},.6,'io').to(n71,{s:rest[3]},.5,'io').to(T[4],{s:rest[4]},.2,'io').to(T[5],{s:rest[5]},.2,'io').to(n92,{s:rest[6]},.5,'io');
 flip(pc[2],n48,T[3]);flip(pc[3],n71,T[4]);flip(pc[4],T[4],T[5],.1);flip(pc[5],T[5],T[6],.1);flip(pc[6],T[6]);pc[6].to(n92,{s:1.1},.12,'out').to(n92+.12,{s:1},.34,'back');hl.to(T[3]-.08,{a:.25},.1).to(n71,{a:1},.2);S.sfx(n48,'pop',.7);S.sfx(n71,'pop',.7);S.sfx(n92,'pop',.8);
 // all five side by side, the apical third only: the canal steps wider, what is left of the lesion steps smaller
 const Z=S.group({order:30});Z.add(card(-30,540,1140,920,CREAMY));Z.from(tg,{y:'+=940'},.46,'soft');Z.exit(x,{x:'-=1150'},.4,'in');S.sfx(tg,'slide',.7);LN.hide(tg+.6);C.hide(tg+.6);
 const W5=200,G5=211,X5=18,cx=i=>X5+i*G5+W5/2,PY=742,PH=376;
 Z.add(word('healed at 1 year',540,684,46,INK),S.dyn(c=>{c.strokeStyle='#c8973f';c.globalAlpha=.7;c.lineWidth=3;for(const[a,b]of[[26,330],[750,1054]]){c.beginPath();c.moveTo(a,682);c.lineTo(b,682);c.stroke()}}));
 [2,3,4,5,6].forEach((n,i)=>{const p=pane({x:X5+i*G5,y:PY,w:W5,h:PH,k:.5,ay:PH-128,n,gp:1,rad:16,frame:6,les:rest[n],res:1.5}),t=S.tag('+'+n,{x:cx(i),y:PY+2,size:50,color:i?'gold':'rust'}),v=word(P[n],cx(i),1180,92,i?INK:RUST);Z.add(p,t,v);const d=tg+.3+i*.07;t.from(d,{s:.2,a:0},.3,'back');v.from(d+.06,{s:.4,a:0},.3,'back');S.sfx(d,'tick',.35)
  if(i)v.to(ts+i*.05,{y:'-=14'},.1,'out').to(ts+.1+i*.05,{y:'+=14'},.3,'back')});
 const bx0=cx(1)-92,bx1=cx(4)+92;Z.add(S.dyn((c,t)=>{const p=E.out(clamp((t-tq)/.5));if(p<=0)return;c.strokeStyle='#2c5da6';c.lineWidth=8;c.lineCap='round';c.lineJoin='round';const m=(bx0+bx1)/2,h=(bx1-bx0)/2*p;c.beginPath();c.moveTo(m-h,1226);c.lineTo(m-h,1244);c.lineTo(m+h,1244);c.lineTo(m+h,1226);c.stroke()}));
 const ns=S.tag('no significant difference',{x:(bx0+bx1)/2,y:1292,size:50,color:'blue'});Z.add(ns);ns.from(ts,{s:.3,a:0},.34,'back');S.sfx(ts,'tap',.7);
}

// ================= b4: two cohorts, small against large =================
S.headline('b4',{sub:'Unadjusted success, by final size'});
{const e=B.b4.t0-.36,x=B.b5.t0-.36,tL=at('b4','London')-.12,tH=at('b4','Hiroshima')-.12,tg=at('b4','larger')-.08,tw=at('b4','worse')-.1,Z=S.group({order:40}),k=.6,h=258,w=300,RY=[716,1058],PX=[24,546];
 Z.add(card(-30,540,1140,920,BLUEY));Z.from(e,{x:'+=1150'},.46,'soft');Z.exit(x,{y:'+=940'},.4,'in');S.sfx(e,'whoosh',.6);Z.add(S.dyn(c=>{c.strokeStyle='#a9c6ee';c.globalAlpha=.5;c.lineWidth=3;c.beginPath();c.moveTo(30,992);c.lineTo(1050,992);c.stroke()}));
 // filling widths to scale with the sizes named: 30, over 30, 50, 55
 const N=[1,3,4,5],SZ=['≤30','>30','≤50','≥55'],L0=[.374,.49,.3,.68],big=[1,3];
 const ps=N.map((n,i)=>{const X=PX[i%2],Y=RY[i>>1],p=pane({x:X,y:Y,w,h,k,ay:162,n,gp:1,tint:COOL,rad:18,frame:7,les:L0[i],res:1.45}),t=S.tag(SZ[i],{x:X+w/2,y:Y+36,size:50,color:big.includes(i)?'gold':'cream'});Z.add(p,t);
  if(big.includes(i)){p.to(tg,{y:Y-18},.16,'out').to(tg+.16,{y:Y},.36,'back');t.to(tg,{y:Y+18},.16,'out').to(tg+.16,{y:Y+36},.36,'back');p.les.to(tw,{s:L0[i]*1.16},.2,'out').to(tw+.2,{s:L0[i]},.4,'back')}return p});S.sfx(tg,'tap',.5);S.sfx(tw,'thud',.7);
 [['London',tL,0],['Hiroshima',tH,1]].forEach(([s,t,r])=>{const q=word(s,26+measure(s,58,800)/2,RY[r]-33,56,'#fffaf0',{lift:6,sh:.6});Z.add(q);q.from(t,{x:'-=60',a:0},.32,'back');S.sfx(t+.05,'tap',.5);for(const p of[ps[r*2],ps[r*2+1]])p.to(t,{y:RY[r]-12},.12,'out').to(t+.12,{y:RY[r]},.32,'back')});
 [['86%',tL+.42,0,'#fffaf0',94],['76%',tw,1,'#ffd45c',94],['better',tw-.12,2,'#fffaf0',62],['worse',tw,3,'#ffd45c',62]].forEach(([s,t,i,c,z])=>{const q=word(s,PX[i%2]+w+(i%2?118:124),RY[i>>1]+140,z,c,{lift:6,sh:.6});Z.add(q);q.from(t,{s:.4,a:0},.3,'back')});
}

// ================= b5: who chose the size? =================
S.headline('b5',{sub:'Plausible, not a tested result'});
{const e=B.b5.t0-.36,x=B.b6.t0-.36,ta=at('b5','assign')-.06,tz=at('b5','size')-.02,tc=at('b5','cohorts')-.24,tW=at('b5','wide')-.08,tD=at('b5','damaged')-.04,tA=at('b5','apex'),tB=at('b5','bigger')-.1,tF=at('b5','file')-.06,tw=at('b5','which')-.06,tP=at('b5','part')-.1;
 // ---- the trial: the same narrow canal twice, and the size is handed out
 const K1=.76,CY=1085,Z=S.group({order:43.2}),ay=1004+(YE-CY)*K1-540,o={y:540,h:920,k:K1,ax:270,ay,res:1.15},A=pane({...o,x:0,w:560}),C=pane({...o,x:540,w:600});Z.add(A,C,card(533,540,14,920,{color:'#fffaf0',to:'#e6d6ae',lift:16,rough:.5}));Z.from(e,{y:'+=930'},.48,'soft').hide(tc+.6);S.sfx(e,'slide',.7);
 [[A,2,ta+.2,270],[C,6,tz+.06,810]].forEach(([p,n,t,X],i)=>{const l=[1,2,4,6].filter(m=>m<=n).map(m=>{const q=twin(LUM[m]);p.v.add(q);return q}),f=twin(FIL[n]);p.v.add(f);seat(f,t,.34);l.forEach((q,j)=>q.from(t-.14+j*.05,{a:0},.05,'out'));S.sfx(t-.2,'slide',.5);S.sfx(t,'thud',.7);p.to(t,{y:'+=7'},.05,'out').to(t+.05,{y:'-=7'},.28,'back');const g=S.tag('assigned +'+n,{x:X,y:712,size:56,color:'gold'});Z.add(g);g.from(t-.26,{y:'-=190'},.32,'back')});
 // ---- the cohort: the apex was wide and damaged first, and the file followed
 const q=RT,TIP=[566,1060],cW=Y=>Math.max(q.cw(Y),Y>YC?68+(Y-YC)*.3:68+(YC-Y)*.062),l1=q.lumen(Y=>lerp(q.cw(Y),cW(Y),.5)),l2=q.lumen(cW);
 // the damage is on the root: resorption bays scooped out of cementum and dentin, the foramen blown wide to one side; behind it an ordinary lesion in the bone
 const DP=G.smooth([[-240,-204],[-220,-150],[-208,-100],[-218,-48],[-252,22],[-230,92],[-158,138],[-50,154],[72,140],[162,100],[208,38],[198,-36],[166,-100],[168,-150],[188,-204],[60,-216],[-120,-220]],true)[0],BAY=[[572,1198,52],[474,1182,27],[436,1142,19],[642,1166,25],[664,1124,15]];
 const dmg=free(S,[-280,-240,236,180],c=>lesPaint(c,DP,{seed:8,cx:-26,cy:60}),{x:FO[0],y:FO[1],lift:0,shadow:0,res:1.4});
 const bays=free(S,[380,1090,700,1260],c=>{c.save();pth(c,RT.O(0));c.clip();for(const[X,Y,r]of BAY)M.hole(c,G.blob(X,Y,r,r*.92,{seed:Math.round(X),amp:.08}),{color:'#a8414a',to:'#6a222e',depth:9,rough:.4,lip:'rgba(255,240,205,.9)'});c.restore()},{lift:0,shadow:0,res:1.5});
 const thin=RT.mfile(24,.02),fat=RT.mfile(62,.03,860);
 // it binds: two small gold marks where the flutes touch the canal walls
 const hit=S.dyn((c,t)=>{const u=t-tF;if(u<0)return;const h=E.out(clamp(u/.5));c.lineCap='round';for(const d of[-1,1]){const g=c.createLinearGradient(0,TIP[1]-110,0,TIP[1]);g.addColorStop(0,'rgba(255,205,80,0)');g.addColorStop(.4,'rgba(255,214,98,1)');g.addColorStop(1,'rgba(255,196,60,1)');c.strokeStyle=g;c.lineWidth=lerp(22,11,h);c.beginPath();c.moveTo(540+d*68,TIP[1]-110);c.lineTo(540+d*65,TIP[1]-10);c.stroke()}});
 const V=S.group({order:43.6});rig(V,540,1128,1.02,540,1004);const bb=S.group({x:540,y:960,s:1.5});bb.add(twin(bone));V.add(bb,S.dyn(c=>{c.save();c.globalCompositeOperation='multiply';c.fillStyle=COOL;c.fillRect(-250,215,1580,1490);c.restore()}),dmg,twin(RT.root),twin(LUM[0]),l1,l2,bays,thin,fat,hit);
 const ct=S.tag('Cohorts',{x:890,y:712,size:60,color:'blue',order:43.7});ct.from(tc+.16,{y:'-=190'},.34,'back').exit(tw-.04,{y:'-=190'},.24,'in');V.show(tc).set(-1,{ox:1400}).to(tc,{ox:0},.5,'soft');S.sfx(tc,'whoosh',.7);
 l1.from(tW,{a:0},.08,'out');l2.from(tW+.2,{a:0},.08,'out');S.sfx(tW,'tap',.6);S.sfx(tW+.2,'thud',.6);V.to(tW,{oy:6},.05,'out').to(tW+.05,{oy:0},.14,'back').to(tW+.2,{oy:9},.05,'out').to(tW+.25,{oy:0},.25,'back');
 dmg.from(tD,{a:0},.3,'out');bays.from(tD+.08,{a:0},.25,'out');S.sfx(tD,'tear',.6);
 // only now the files: a thin one rattles, the thick one follows the canal
 const h0=Math.max(tA-.16,tD+.44);thin.show(h0).set(-1,{y:120}).to(h0,{y:TIP[1]+26},.34,'out');let u=h0+.34;const wd=clamp((tB-.02-u)/4,.08,.17);[[-40,-1.4],[42,1.5],[-38,-1.3],[0,0]].forEach(([dx,ro],i)=>{thin.to(u,{x:540+dx,rot:ro},wd,'sine');S.sfx(u+wd*.8,'tick',.45);u+=wd});thin.exit(tB,{y:80},.28,'in');
 fat.show(tB+.06).set(-1,{y:120}).to(tB+.06,{y:TIP[1]-70},Math.max(.3,tF-tB-.22),'out').to(tF-.14,{y:TIP[1]},.14,'in');S.sfx(tB+.1,'slide',.5);S.sfx(tF,'thud',.9);V.to(tF,{oy:12},.05,'out').to(tF+.05,{oy:0},.35,'back');
 const say=(s,t,X,Y0,tx,ty)=>{const g=S.group({x:X,y:Y0,order:43.7}),w=measure(s,60,700)/2+30;g.add(S.dyn((c,t2)=>{const p=E.out(clamp((t2-t-.12)/.3)),sg=Math.sign(tx-X);c.lineCap='round';for(const[o,f,lw]of[[3,'rgba(8,14,40,.5)',7],[0,'#ffd45c',5]]){c.strokeStyle=f;c.lineWidth=lw;c.beginPath();c.moveTo(sg*w*.8,o);c.lineTo(lerp(sg*w*.8,tx-X,p),lerp(0,ty-Y0,p)+o);c.stroke()}}),S.tag(s,{x:0,y:0,size:60,color:'gold'}));g.from(t,{x:'-=420'},.3,'back');g.exit(tw-.04,{x:'-=460'},.24,'in');S.sfx(t+.05,'tap',.4)};
 say('Wide',tW,150,800,474,940);say('Damaged',tD,196,1150,446,1094);
 // ---- back to London: this is the root that ended up over size 30
 V.to(tw,{ox:270},.6,'io').view(tw,540,1075,.66,.6);S.sfx(tw,'whoosh',.6);
 const Q=pane({x:0,y:540,w:546,h:920,k:.66,ax:270,ay:1004+(YE-1075)*.66-540,n:1,gp:1,tint:COOL,order:43.62,res:1.1,les:.374}),bar=card(533,540,14,920,{color:'#fffaf0',to:'#e6d6ae',lift:16,rough:.5,order:43.63}),bt=S.group({order:43.64}),t30=S.tag('≤30',{x:270,y:712,size:66,color:'cream',order:43.65}),t31=S.tag('>30',{x:810,y:712,size:66,color:'gold',order:43.65});
 Q.from(tw,{x:-600},.6,'io').hide(x+.6);bar.from(tw,{x:-60},.6,'io').hide(x+.6);t30.from(tw+.3,{y:'-=190'},.32,'back').hide(x+.6);t31.from(tw+.36,{y:'-=190'},.32,'back').hide(x+.6);
 bt.add(card(-30,1178,1140,300,BLUEY),word('86%',246,1258,122,'#fffaf0',{lift:6,sh:.6}),word('76%',834,1258,122,'#ffd45c',{lift:6,sh:.6}));bt.from(tw+.2,{y:'+=320'},.46,'soft').hide(x+.6);const gt=S.tag('part of\nthe gap?',{x:540,y:1254,size:52,color:'gold',order:43.66});gt.from(tP,{s:.2,rot:-14},.4,'back').sway({rot:1.4,period:2.6}).hide(x+.6);S.sfx(tP,'pop',.6);
 V.hide(x+.6);
}

// ================= b6: six roots cut across, each in its slice of socket bone; no two canals alike =================
// shapes of root and canal, shared with the last beat
const SEC=(()=>{const SC=.74,ov=(a,b,sd,am=.045)=>G.blob(0,0,a,b,{seed:sd,amp:am}),pol=(n,f)=>[Array.from({length:n},(_,i)=>f(i/n*6.2832))],sup=(a,b,e,dx=0,dy=0,bend=0)=>pol(96,t=>[Math.sign(Math.cos(t))*Math.pow(Math.abs(Math.cos(t)),e)*a+dx+bend*Math.sin(t)*Math.sin(t),Math.sign(Math.sin(t))*Math.pow(Math.abs(Math.sin(t)),e)*b+dy]),
 arcBand=(r0,r1,a0,a1,sq=1)=>{const p=[],q=[];for(let i=0;i<=40;i++){const a=lerp(a0,a1,i/40)*R,b=Math.min(1,Math.min(i,40-i)/5),m=(r0+r1)/2,h=(r1-r0)/2*Math.sqrt(b);p.push([Math.cos(a)*(m+h),Math.sin(a)*(m+h)*sq]);q.unshift([Math.cos(a)*(m-h),Math.sin(a)*(m-h)*sq])}return[[...p,...q]]},sc=q=>q.map(p=>p.map(([x,y])=>[x*SC,y*SC]));
 return[{o:ov(138,146,3),c:sup(24,26,1,9,-7)},{o:ov(152,122,11),c:sup(72,36,.8,-6,5)},
  {o:pol(120,a=>[Math.cos(a)*(120-20*Math.sin(a)*Math.sin(a)+16*Math.cos(2*a)),Math.sin(a)*(154-10*Math.cos(a))]).map(p=>p.map(([X,Y])=>[X*(1-.24*Math.exp(-Math.pow(Y/46,2))),Y])),c:[(()=>{const w=y=>{const v=Math.abs(y),o=Math.sqrt(Math.max(0,27*27-(v-71)**2));return v>76?o:3.4*Math.log(Math.exp((v>44?o:0)/3.4)+Math.exp(6.6/3.4))},l=[],q=[];for(let i=0;i<=120;i++){const y=-98*Math.cos(i/120*Math.PI);l.push([-w(y),y]);q.unshift([w(y),y])}return[...l,...q.slice(1,-1)]})()]},
  {o:ov(150,142,21,.035).map(p=>p.map(([X,Y])=>{const d=Math.exp(-(Math.pow((X-150)/60,2)+Math.pow(Y/42,2)));return[X-70*d,Y]})),c:arcBand(62,88,52,308,.96)},{o:pol(120,a=>[Math.cos(a)*146,Math.sin(a)*(118+12*Math.sin(a))-14*Math.cos(2*a)]),c:pol(110,a=>[Math.cos(a)*72,Math.sin(a)*27+26*Math.pow(Math.cos(a),2)-12])},
  {o:pol(120,a=>[Math.cos(a)*(100+10*Math.cos(2*a)),Math.sin(a)*150]),c:sup(11,100,.7,4,0,-9)}].map(q=>({o:sc(q.o),c:sc(q.c)}))})();
const segD=(P,x,y)=>{let b=1e9;for(let i=0;i<P.length;i++){const[p,q]=P[i],[u,v]=P[(i+1)%P.length],dx=u-p,dy=v-q,t=clamp(((x-p)*dx+(y-q)*dy)/(dx*dx+dy*dy||1)),d=(p+dx*t-x)**2+(q+dy*t-y)**2;if(d<b)b=d}return Math.sqrt(b)};
// the tubules follow a field that runs from 0 on the root surface to 1 on the canal wall
const field=(OUT,CN)=>{const N=80,Z=3.6,X0=-N*Z/2,seg=(P,x,y)=>{let b=1e9;for(let i=0;i<P.length;i++){const[p,q]=P[i],[u,v]=P[(i+1)%P.length],dx=u-p,dy=v-q,t=clamp(((x-p)*dx+(y-q)*dy)/(dx*dx+dy*dy||1)),d=(p+dx*t-x)**2+(q+dy*t-y)**2;if(d<b)b=d}return Math.sqrt(b)},ins=(P,x,y)=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[p,q]=P[i],[u,v]=P[j];if(q>y!==v>y&&x<(u-p)*(y-q)/(v-q)+p)k=!k}return k};
 let g=[];for(let j=0;j<=N;j++){g.push([]);for(let i=0;i<=N;i++){const x=X0+i*Z,y=X0+j*Z,o=seg(OUT,x,y),c=seg(CN,x,y);g[j].push(!ins(OUT,x,y)?-o/60:ins(CN,x,y)?1+c/60:o/(o+c+1e-6))}}
 for(let k=0;k<4;k++)g=g.map((r,j)=>r.map((v,i)=>{if(!i||!j||i===N||j===N)return v;return v*.4+.15*(g[j-1][i]+g[j+1][i]+r[i-1]+r[i+1])}));
 const f=(x,y)=>{const u=clamp((x-X0)/Z,0,N-1e-6),v=clamp((y-X0)/Z,0,N-1e-6),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;return lerp(lerp(g[j][i],g[j][i+1],a),lerp(g[j+1][i],g[j+1][i+1],a),b)};
 const contour=l=>{const nx=new Map(),pt=(i,j,h)=>{const a=g[j][i],b=h?g[j][i+1]:g[j+1][i],t=(l-a)/(b-a||1e-9);return h?[X0+(i+t)*Z,X0+j*Z]:[X0+i*Z,X0+(j+t)*Z]},ps={};const ed=(i,j,h)=>{const k=`${i},${j},${h}`;ps[k]=ps[k]||pt(i,j,h);return k};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=g[j][i]>l,b=g[j][i+1]>l,c=g[j+1][i+1]>l,d=g[j+1][i]>l,T=()=>ed(i,j,1),B0=()=>ed(i,j+1,1),L0=()=>ed(i,j,0),R0=()=>ed(i+1,j,0),k=a*8+b*4+c*2+d,q=(p,n)=>nx.set(p,n);switch(k){case 1:q(B0(),L0());break;case 2:q(R0(),B0());break;case 3:q(R0(),L0());break;case 4:q(T(),R0());break;case 5:q(T(),L0());q(B0(),R0());break;case 6:q(T(),B0());break;case 7:q(T(),L0());break;case 8:q(L0(),T());break;case 9:q(B0(),T());break;case 10:q(L0(),B0());q(R0(),T());break;case 11:q(R0(),T());break;case 12:q(L0(),R0());break;case 13:q(B0(),R0());break;case 14:q(L0(),B0());break}}
  const out=[];while(nx.size){const s0=nx.keys().next().value,p=[];let k=s0;while(nx.has(k)){p.push(ps[k]);const n=nx.get(k);nx.delete(k);k=n}if(p.length>14)out.push(p)}return out};
 const trace=(x,y)=>{const p=[[x,y]];for(let k=0;k<70;k++){const e=2.2,gx=f(x+e,y)-f(x-e,y),gy=f(x,y+e)-f(x,y-e),m=Math.hypot(gx,gy)||1;x+=gx/m*2.6;y+=gy/m*2.6;const v=f(x,y);if(v>.90)break;p.push([x,y])}return p};return{contour,trace}};
// one root cut across: socket bone, bright socket wall, ligament band, cementum, dentin with radial tubules, canal
const secArt=(c,o,cn,sd,{RX=160,RY=146}={})=>{const r=rng(sd),OUT=o[0],F=field(OUT,cn[0]),Bn=[G.rrect(-RX,-RY,2*RX,2*RY,30)[0].map(([x,y],i)=>[x+2.2*Math.sin(i*.9+sd),y+2.2*Math.cos(i*.7+sd)])],LD=G.offset(o,25)[0];
 for(let i=12;i>0;i-=1.5)cut(c,G.tf(Bn,{x:i*.42,y:i}),{color:mix('#c9a871','#6e5230',i/12),lift:0,rough:.4,rim:0,th:0});cut(c,Bn,{color:'#e6c690',to:'#c2965a',lift:0,rough:.8,th:0});
 M.trabecle(c,Bn,{seed:sd+5,pitch:27,open:.97,strut:.24,keep:([x,y])=>!inP(LD,x,y)&&Math.abs(x)<RX-12&&Math.abs(y)<RY-12});
 cut(c,G.offset(o,19),{color:'#fff5da',to:'#f1dbae',lift:2.5,rough:.4,rim:1});hole(c,G.offset(o,11),{color:'#dc9282',to:'#b9685f',depth:5,rough:.2});
 for(let i=7;i>0;i-=1.4)cut(c,G.tf(o,{x:i*.42,y:i}),{color:mix('#b98f55','#6e5230',i/7),lift:0,rough:.3,rim:0,th:0});
 cut(c,o,{color:'#dfbd84',to:'#c79d60',lift:0,rough:.5,th:0});cut(c,G.offset(o,-7),{color:'#fff6e0',to:'#f1dfb8',lift:0,rough:.3,rim:.8});
 // tubules run from the canal outward and fade before the cementum
 const n=Math.round(OUT.length*1.5);for(let i=0;i<n;i++){const u=i/1.5,p=OUT[Math.floor(u)%OUT.length],q=OUT[(Math.floor(u)+1)%OUT.length],t=u%1,l=F.trace(lerp(p[0],q[0],t),lerp(p[1],q[1],t)),m=l.length;if(m<12)continue;const cl=i%2?'#8f6430':'#ffffff';line(c,l.slice(Math.floor(m*.5)),{color:cl,w:1.2,a:i%2?.34:.5});line(c,l.slice(Math.floor(m*.3),Math.floor(m*.5)+1),{color:cl,w:1.1,a:i%2?.14:.22})}
 cut(c,G.offset(cn,6),{color:'#fff6de',to:'#ecd09c',lift:3,rough:.4});hole(c,cn,{color:'#3a1a12',to:'#160806',depth:11,rough:.4});c.save();pth(c,cn);c.clip();for(let i=0;i<30;i++){c.fillStyle='rgba(180,120,80,.25)';c.beginPath();c.arc((r()-.5)*200,(r()-.5)*200,1+r()*2.4,0,7);c.fill()}c.restore()};
// gutta-percha seen end-on: one round master cone, then as many accessory cones as the shape needs
const packOf=cn=>{const P=cn[0],b=G.bbox(cn),pts=[];for(let y=b.y;y<=b.y+b.h;y+=2)for(let x=b.x;x<=b.x+b.w;x+=2)if(inP(P,x,y))pts.push([x,y,segD(P,x,y)]);const out=[];for(let n=0;n<18;n++){let best=null;for(const p of pts){let d=p[2];for(const[X,Y,Q]of out)d=Math.min(d,Math.hypot(p[0]-X,p[1]-Y)-Q);if(!best||d>best[2])best=[p[0],p[1],d]}if(!best||best[2]<4.2)break;out.push([best[0],best[1],Math.min(best[2]-.8,n?10:17)])}return out};
const coneArt=(c,X,Y,Q,main)=>{for(let k=main?7:4;k>0;k-=1.2)cut(c,G.ellipse(X+k*.4,Y+k,Q),{color:'#a5481a',lift:0,rough:0,rim:0,th:0});cut(c,G.ellipse(X,Y,Q),{color:'#ff9d52',to:'#dc6a24',lift:0,rough:.15,th:0});if(Q>6)cut(c,G.ellipse(X-Q*.1,Y-Q*.1,Q*.56),{color:'#ffb573',to:'#f08a3e',lift:1,rough:.15,rim:.6})};
S.headline('b6',{sub:'Expert consensus, white paper'});
{const t0=B.b6.t0,e=t0-.36,x=B.b7.t0-.36,tS=at('b6','standard')-.08,tZ=at('b6','size')-.1,td=at('b6','depends')-.12,tC=at('b6','canal')-.1,tI=at('b6','irrigation')-.12,tO=at('b6','obturation')-.12;
 const CW=360,CH=336,X0=0,Y0=654,cc=(i,j)=>[X0+(i+.5)*CW,Y0+(j+.5)*CH];
 const DR=S.group({order:44});rig(DR,540,1010,1);
 // a navy tray with a thin gold inlay, blue beds
 const tray=S.paper(G.rect(-200,440,1480,1120),{color:'#1b3470',to:'#0c1838',plies:0,lift:30,thick:0,res:1.25,rough:1,tex:.5,paint:c=>{const g=c.createLinearGradient(0,560,900,1440);g.addColorStop(0,'#27468a');g.addColorStop(.5,'#182f66');g.addColorStop(1,'#0c1838');c.fillStyle=g;c.fillRect(-220,420,1520,1160);
  for(let i=-1;i<4;i++)for(let j=-1;j<3;j++){const[X,Y]=cc(i,j),w=CW-22,h=CH-22,P=G.rrect(X-w/2,Y-h/2,w,h,14);M.cut(c,G.rrect(X-w/2-5,Y-h/2-5,w+10,h+10,18),{color:'#f3cf74',to:'#b88430',lift:2,rough:.2,rim:1});M.cut(c,G.rrect(X-w/2-2,Y-h/2-2,w+4,h+4,15),{color:'#22407e',to:'#132456',lift:0,rough:.2,rim:0});M.hole(c,P,{color:'#2f5ea8',to:'#17306a',depth:22,rough:.4});c.save();pth(c,P);c.clip();const a=[],b=[];for(let k=0;k<w+h;k+=9){a.push([[X-w/2+k,Y-h/2],[X-w/2+k-h,Y+h/2]]);b.push([[X-w/2+k-h,Y-h/2],[X-w/2+k,Y+h/2]])}M.lines(c,a,{color:'#0a1536',w:1.3,a:.3});M.lines(c,b,{color:'#8fb2ea',w:1.2,a:.2});const q=c.createRadialGradient(X-30,Y-40,40,X,Y,250);q.addColorStop(0,'rgba(150,190,250,.3)');q.addColorStop(1,'rgba(4,10,34,.4)');c.fillStyle=q;c.fillRect(X-w/2,Y-h/2,w,h);c.restore()}
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){const X=X0+i*CW,Y=Y0+j*CH;M.cut(c,G.ellipse(X,Y,7),{color:'#ffe9a8',to:'#c08a34',lift:3,rough:.1,rim:1.2})}}});
 DR.add(tray);
 const all=SEC.map((q,i)=>{const[X,Y]=cc(i%3,Math.floor(i/3)),g=S.group({x:X,y:Y,rot:[0,0,3,-5,-3,0][i]}),b=G.bbox(q.c),bx=[b.x-16,b.y-16,b.x+b.w+16,b.y+b.h+16],body=free(S,[-170,-166,180,182],c=>secArt(c,q.o,q.c,i+40),{lift:14,res:2.2,sh:.75}),pk=packOf(q.c),m=pk[0];
  // irrigant lies low and dark in the canal; the closed end of a 30-gauge needle shows in it
  const wet=free(S,bx,c=>{cut(c,q.c,{color:'#3b86cf',to:'#174c96',lift:0,rough:.2,th:0,rim:0});c.save();pth(c,q.c);c.clip();c.shadowColor='rgba(4,14,48,.95)';c.shadowBlur=10*kOf(c);c.shadowOffsetX=4*kOf(c);c.shadowOffsetY=7*kOf(c);c.beginPath();c.rect(-300,-300,600,600);q.c[0].forEach(([X,Y],i)=>i?c.lineTo(X,Y):c.moveTo(X,Y));c.closePath();c.fillStyle='#000';c.fill('evenodd');c.restore()},{lift:0,shadow:0,res:2}),
  nq=Math.min(7.5,m[2]*.62),ndl=free(S,[m[0]-12,m[1]-12,m[0]+13,m[1]+14],c=>{cut(c,G.ellipse(m[0],m[1],nq),{color:'#dfe7f2',to:'#7f93b4',lift:2,rough:0,rim:1});cut(c,G.ellipse(m[0]-nq*.2,m[1]-nq*.2,nq*.42),{color:'#ffffff',to:'#cfdaea',lift:0,rough:0,rim:0})},{lift:3,res:2.4}),
  ring=free(S,bx,c=>{const O=G.offset(q.c,10),I=G.offset(q.c,3);cut(c,[O[0],I[0]],{color:'gold',lift:4,rough:.2,th:2})},{lift:4,res:2}),
  // sealer in every corner, accessory cones beside the master cone
  acc=free(S,bx,c=>{cut(c,q.c,{color:'#efe3c6',to:'#cdbb96',lift:0,rough:.2,th:0,rim:0});c.save();pth(c,q.c);c.clip();c.shadowColor='rgba(60,40,20,.7)';c.shadowBlur=6*kOf(c);c.shadowOffsetX=2*kOf(c);c.shadowOffsetY=4*kOf(c);c.beginPath();c.rect(-300,-300,600,600);q.c[0].forEach(([X,Y],i)=>i?c.lineTo(X,Y):c.moveTo(X,Y));c.closePath();c.fillStyle='#000';c.fill('evenodd');c.restore();pk.slice(1).forEach(([X,Y,Q])=>coneArt(c,X,Y,Q,0))},{lift:0,shadow:0,res:2.2}),
  mc=free(S,[m[0]-m[2]-4,m[1]-m[2]-4,m[0]+m[2]+8,m[1]+m[2]+12],c=>coneArt(c,m[0],m[1],m[2],1),{lift:9,res:2.4});
  g.add(body,ring,wet,ndl,acc,mc);DR.add(g);g.m=m;const d=[0,.05,.1,.05,.1,.15][i],tm=tO+d*1.4;
  ring.from(tC+d,{s:1.6,a:0},.3,'out').exit(tI-.1,{a:0},.2);wet.from(tI+d*1.4,{a:0},.4,'soft');ndl.from(tI+.2+d*1.4,{s:.2,a:0},.3,'back');mc.from(tm,{y:'-=260',s:1.5},.32,'in');acc.from(tm+.36,{a:0},.3,'out');S.sfx(tC+d,'tick',.35);S.sfx(tm+.3,'tap',.42);g.to(tm+.31,{y:'+=4'},.05,'out').to(tm+.36,{y:'-=4'},.25,'back');return g});
 S.sfx(tI,'drop',.6);
 // one size 30 hand file, tried in two of them: it fits the round canal and rattles in the oval one
 const p0=[cc(0,0)[0]+all[0].m[0],cc(0,0)[1]+all[0].m[1]],p1=[cc(1,0)[0]+all[1].m[0],cc(1,0)[1]+all[1].m[1]],f30=S.group({x:p0[0],y:p0[1],rot:118});f30.add(free(S,[-62,-560,62,10],c=>fileArt(c,{L:330,w0:12,w1:20,HW:46,H:184,col:'#2b69c4',label:'30',ls:40,cutTo:.74,pitch:.34}),{lift:30,res:1.7,tex:.4}));DR.add(f30);
 const fit=S.dyn((c,t)=>{const k=clamp((t-tS)/.2)*clamp((tZ-.2-t)*5);if(k<=0)return;c.globalAlpha=k;c.strokeStyle='#ffd45c';c.lineWidth=5;c.lineCap='round';for(const a of[-.5,2.64]){c.beginPath();c.arc(p0[0],p0[1],24,a-.5,a+.5);c.stroke()}c.globalAlpha=1});DR.add(fit);
 f30.from(e+.3,{x:'+=700',y:'+=420'},.6,'soft');f30.to(tS-.34,{x:p0[0]+70,y:p0[1]+36},.2,'io').to(tS-.12,{x:p0[0],y:p0[1]},.12,'in');S.sfx(tS,'thud',.6);all[0].to(tS,{y:'+=5'},.05,'out').to(tS+.05,{y:'-=5'},.25,'back');
 const tp=Math.max(tS+.5,tZ-.22);f30.to(tp-.2,{x:p0[0]+70,y:p0[1]+36},.16,'out').to(tp,{x:p1[0]+70,y:p1[1]+36},.2,'io').to(tp+.2,{x:p1[0],y:p1[1]},.12,'in');
 [[-26,-3],[28,3],[-24,-3],[26,3],[-14,-1],[0,0]].forEach(([dx,ro],i)=>{f30.to(tp+.34+i*.11,{x:p1[0]+dx,rot:118+ro},.11,'sine');S.sfx(tp+.42+i*.11,'tick',.4)});f30.exit(Math.max(td-.1,tp+1.05),{x:'+=800',y:'+=460'},.36,'in');
 DR.show(e);DR.set(-1,{oy:-1500}).to(e,{oy:0},.56,'soft');S.sfx(e,'slide',.75);
 // the irrigation needle comes in over the tray
 const ndl=K.needle(S,{x:0,y:0,s:2.5});const nh=S.group({x:cc(2,1)[0]+all[5].m[0]+8,y:cc(2,1)[1]+all[5].m[1]-8,order:44.2,rot:38,z:46});nh.add(ndl);nh.from(tI-.42,{x:'+=620',y:'-=620'},.46,'soft');nh.exit(tO-.36,{x:'+=620',y:'-=620'},.34,'in');nh.sway({x:4,y:3,period:2.6});
 S.cam.to(tC,{s:1.02,y:-6},1.2,'io').to(x-.1,{s:1,x:0,y:0},.5,'io');
 DR.hide(x+.6);
}
// ================= b7: the infected lower molar and the real files, in order =================
S.headline('b7',{sub:'past the first file that binds'});S.headline('b8',{sub:'Lab: thinnest wall, files up to size 40'});S.headline('b9',{sub:'Infected lower molars: about three past binding'});
const ISO5=[['20','#f0bd2c'],['25','#d23b2c'],['30','#2b69c4'],['35','#2c9455'],['40','#2b2e38']];
// a whole hand file, tip at 0,0
const handFile=(n,x,y,o={})=>free(S,[-46,-478,46,8],c=>fileArt(c,{L:300,w0:3.4+n*.9,w1:8.6+n*1.05,HW:38,H:152,col:ISO5[n][1],label:ISO5[n][0],ls:33,cutTo:.72}),{x,y,lift:16,res:2,tex:.4,...o});
{const e=B.b7.t0-.36,tI=at('b7','infected')-.1,tL=at('b7','lower')-.1,tm=at('b7','small')-.2,t3=at('b7','three')-.02,ts=at('b7','sizes')+.06,tp=at('b7','past')+.02,tf=at('b7','first')-.1,tb=at('b7','binds')-.05,tP3=at('b8','Past')+.1,tE=at('b8','extra')-.08,tU=at('b8','unproven')-.1,tO=at('b8','and')-.02,tX=at('b8','extracted')-.12,x9=B.b9.t0-.4;
 const J=jawSet(44.25,tI),{JG,T0,les}=J;JG.show(e).set(-1,{y:1840,s:.92}).to(e,{y:905},.5,'soft');S.sfx(e,'slide',.7);S.sfx(tI+.05,'pop',.5);
 for(const t of J.jaw.parts.teeth)if(t!==T0)for(const q of t.kids)q.to(tL,{shade:.42},.5,'io');J.gum.to(tL,{shade:.16},.5,'io');S.sfx(tL,'tick',.3);
 JG.tip(tm-.1,280,1120,2.3,.66);const LN=lens(44.35,0,280,1120),V=close({lums:[0,1,2,3],s:.9,cy:1070,X:280});LN.fill(V);LN.q.to(tm+.2,{r:1250},.52,'in');LN.show(tm+.18);S.sfx(tm+.1,'whoosh',.5);
 const F=[0,1,2,3].map(n=>V.f(n)),C=S.group({order:44.4}),FX=n=>630+n*96,FY=1150;C.add(card(560,540,640,920,CREAMY),S.dyn(c=>{c.strokeStyle='#c8973f';c.globalAlpha=.6;c.lineWidth=3;c.beginPath();c.moveTo(580,560);c.lineTo(580,1450);c.stroke()}));C.from(tm+.42,{x:'+=560'},.42,'soft');S.sfx(tm+.5,'slide',.6);
 const row=[0,1,2,3].map(n=>handFile(n,FX(n),FY)),tg=[word('0',FX(0),1206,66,INK)],lb=word('binds first',FX(0)+58,1272,48,INK);for(let n=1;n<4;n++)tg.push(word('+'+n,FX(n),1206,64,INK));C.add(...row,...tg,lb,word('Example',FX(0)+46,668,46,INK));lb.from(tm+1.02,{a:0,y:'+=24'},.25);
 row.forEach((r,n)=>r.from(tm+.6+n*.07,{y:'+=560'},.36,'soft'));tg[0].from(tm+.95,{a:0,y:'+=30'},.25);
 // each file is picked from the row, used, and the canal widens
 const T=[tm+1.1,t3,ts,tp];T.forEach((t,n)=>{seat(F[n],t+.04,n?.2:.3);if(n){widen(V,n,t-.02);pull(F[n-1],t-.2,.14);tg[n].from(t,{s:.2,a:0},.3,'back')}S.sfx(t+.04,n<3?'tap':'thud',.6);row[n].to(t-.04,{y:FY-30},.14,'out').to(t+.12,{y:FY},.34,'back');V.to(t+.04,{oy:6},.04,'out').to(t+.08,{oy:0},.2,'back')});
 // the count starts here, and stops there
 const ring=S.dyn((c,t)=>{const a=(X,Y,w,h,t0,t1,col)=>{const p=E.out(clamp((t-t0)/.4)),k=clamp((t1-t)*6);if(p<=0||k<=0)return;c.globalAlpha=k;c.strokeStyle=col;c.lineWidth=8;c.setLineDash([(2*w+2*h)*p,9999]);c.beginPath();c.roundRect(X-w/2,Y-h/2,w,h,24);c.stroke();c.setLineDash([])};a(FX(3),1206,98,84,tp+.1,tP3+9,'#2c9455');a(FX(0),1206,80,84,tf,tP3+9,'#d99a1f')});C.add(ring);S.sfx(tf,'tick',.5);
 row[0].to(tb,{y:FY-26},.12,'out').to(tb+.12,{y:FY},.34,'back');S.sfx(tb+.1,'tap',.6);
 // ---------- b8: one more size ----------
 const f4=handFile(4,FX(4),FY),t4=word('+4',FX(4),1206,64,INK),un=S.tag('unproven',{x:FX(4)-68,y:1284,size:46,color:'rust'});C.add(f4,t4,un);f4.from(tP3,{y:'+=560'},.34,'soft');t4.from(tP3+.2,{s:.2,a:0},.3,'back');S.sfx(tP3+.1,'slide',.5);un.from(tU,{s:.2,a:0},.32,'back');S.sfx(tU,'tap',.6);
 for(let i=0;i<2;i++)V.les.to(tE+i*.5,{s:1.07},.16,'out').to(tE+.16+i*.5,{s:1},.3,'sine');
 // the molar is lifted out of its bone
 JG.set(tU,{x:540,y:958,s:1});LN.exit(tO,{y:'+=940'},.36,'in');C.exit(tO,{y:'+=940'},.36,'in');S.sfx(tO,'whoosh',.4);
 T0.to(tX-.1,{y:'+=8'},.08,'out').to(tX-.02,{y:-215,rot:-3},.6,'back');S.sfx(tX-.05,'tear',.6);les.forEach(l=>l.to(tX,{a:0},.25));JG.to(tX-.1,{x:600},.6,'io');JG.hide(x9+.1);
}

// ================= b8: at the furcation, very close =================
{const tM=at('b8','molars')-.04,tb=at('b8','bigger')-.06,tf=at('b8','files')-.04,tt=at('b8','thinned')-.02,td=at('b8','dentin')-.06,tF=at('b8','furcation')-.12,x9=B.b9.t0-.42;
 // 300 px = 1 mm. canal wall and outer wall, 1.0 mm apart at y 1130, 0.6 mm after three passes
 const YM=1130,N=60,ys=[...Array(N+1)].map((_,i)=>470+i*16.4),bell=y=>Math.exp(-Math.pow((y-YM)/470,2)),Rk=(y,k)=>400-22*Math.pow((y-YM)/330,2)+40*k*bell(y),Lk=(y,k)=>268-14*Math.pow((y-YM)/330,2)-9*k,
  ARC=G.smooth([[694,1460],[702,1330],[704,1220],[700,1130],[702,1060],[716,960],[750,866],[808,812],[868,850],[930,944],[972,1080],[994,1240],[1004,1460]],false)[0],iA=ARC.reduce((b,p,i)=>p[1]<ARC[b][1]?i:b,0),UP=[[872,470],[858,560],[840,650],[822,740]],outer=[...UP,...ARC.slice(0,iA+1).reverse()],far=[...UP,...ARC.slice(iA)],FU=[ARC],FX=[[...ARC,[1004,2100],[694,2100]]];
 const rs=(p,n)=>{const l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T1=l[l.length-1],o=[];let j=1;for(let i=0;i<=n;i++){const d=T1*i/n;while(j<l.length-1&&l[j]<d)j++;const u=(d-l[j-1])/((l[j]-l[j-1])||1);o.push([lerp(p[j-1][0],p[j][0],u),lerp(p[j-1][1],p[j][1],u)])}return o},OP=rs(outer,N),CP=ys.map(y=>[Rk(y,0),y]),LP=ys.map(y=>[Lk(y,0),y]),LO=ys.map(y=>[-190,y+40]);
 const between=(A,Bb,t)=>A.map((p,i)=>[lerp(p[0],Bb[i][0],t),lerp(p[1],Bb[i][1],t)]),zone=(t,q=t)=>[[...between(CP,OP,t),...between(LP,LO,q).reverse()]],canal=(k,g=0)=>[[...ys.map(y=>[Rk(y,k)+g,y]),...ys.map(y=>[Lk(y,k)-g,y]).reverse()]];
 const MZ=S.group({order:44.6}),cen=[806,900],FROM=[600,780];
 const RAD=track(S.group({}),{r:0,cx:FROM[0],cy:FROM[1]});
 const on=S.dyn((c,t)=>{const m=c.getTransform();c.restore();c.save();c.setTransform(m);c.beginPath();c.arc(RAD.get('cx',t),RAD.get('cy',t),Math.max(1,RAD.get('r',t)),0,7);c.clip();c.save()}),off=S.dyn(c=>{c.restore();c.restore();c.save()});
 const rim=S.dyn((c,t)=>{const r=RAD.get('r',t);if(r<4||r>900)return;const X=RAD.get('cx',t),Y=RAD.get('cy',t),w=Math.min(26,r*.12);c.shadowColor='rgba(4,8,26,.6)';c.shadowBlur=30;c.shadowOffsetY=14;c.lineWidth=w;c.strokeStyle='#a87428';c.beginPath();c.arc(X,Y,r+w/2,0,7);c.stroke();c.shadowColor='transparent';c.lineWidth=w*.5;c.strokeStyle='#f6d07a';c.beginPath();c.arc(X,Y,r+w*.45,0,7);c.stroke();c.lineWidth=w*.16;c.strokeStyle='#fff6d8';c.beginPath();c.arc(X,Y,r+w*.5,-2.9,-1.2);c.stroke()});
 const air=S.paper(G.rect(560,700,560,800),{color:'#16306a',to:'#0a1634',plies:0,shadow:0,thick:0,res:1.1,paint:c=>{const g=c.createLinearGradient(0,800,0,1420);g.addColorStop(0,'#0a1634');g.addColorStop(1,'#2a5aa4');c.fillStyle=g;c.fillRect(540,680,600,840);for(let i=0;i<4;i++){const p=[];for(let x=540;x<=1140;x+=12)p.push([x,980+i*120+16*Math.sin(x/90+i*1.4)+6*Math.sin(x/37+i*2)]);M.cut(c,[[...p,[1140,1540],[540,1540]]],{color:mix('#10214c','#3162ac',i/3),to:mix('#0c1a3e','#26509a',i/3),lift:9,rough:1,rim:.5})}}});
 const tooth=S.paper([[[-170,440],[1240,440],[1240,1480],...ARC.slice().reverse(),[-170,1480]]],{color:'#e3c08a',to:'#b98a4c',plies:0,lift:26,thick:12,rim:1.6,rough:.7,res:1.25,tex:.4,paint:c=>{const r=rng(5),g=c.createLinearGradient(-100,470,900,1450);g.addColorStop(0,'#f2d9a8');g.addColorStop(1,'#c4965a');c.fillStyle=g;c.fillRect(-190,430,1450,1060);
   // the far root and the roof: growth lines that follow the surface
   const FP=rs(far,N),XR=ys.map((y,i)=>[1400,lerp(300,1500,i/N)]);M.cut(c,[[...between(FP,XR,.075),[1400,1500],[1400,300]]],{color:'#fbe9c2',to:'#e4bd7c',lift:-4,rough:.7});M.cut(c,[[...between(FP,XR,.26),[1400,1500],[1400,300]]],{color:'#f1d39a',to:'#d0a05c',lift:8,rough:.9});M.cut(c,[[...between(FP,XR,.48),[1400,1500],[1400,300]]],{color:'#e2b873',to:'#b98444',lift:8,rough:.9});const t9=[],t8=[];for(let i=0;i<N*4;i++){const a=FP[Math.floor(i/4)],b=FP[Math.min(N,Math.floor(i/4)+1)],f=(i%4)/4,X=lerp(a[0],b[0],f),Y=lerp(a[1],b[1],f),q=XR[Math.floor(i/4)];(i%2?t9:t8).push([[lerp(X,q[0],.09),lerp(Y,q[1],.09)],[lerp(X,q[0],.4),lerp(Y,q[1],.4)+4],[lerp(X,q[0],.95),lerp(Y,q[1],.95)]])}M.lines(c,t9,{color:'#74451a',w:1.8,a:.34});M.lines(c,t8,{color:'#fff4d8',w:1.7,a:.42});
   // the wall between canal and furcation: cementum, then sheets of dentin stepping down to the canal
   M.hole(c,zone(.93,.98),{color:'#fdeecb',to:'#ecc98d',depth:10,rough:.6});M.hole(c,zone(.70,.72),{color:'#f6dca8',to:'#dfb473',depth:12,rough:.9});M.hole(c,zone(.46,.46),{color:'#ebc78a',to:'#cd9c58',depth:12,rough:.9});M.hole(c,zone(.24,.22),{color:'#dcb06c',to:'#b98444',depth:12,rough:.8});
   const a=[],b=[];for(let i=0;i<N*3;i++){const j=Math.floor(i/3),f=(i%3)/3,k=Math.min(N,j+1),P=[lerp(CP[j][0],CP[k][0],f),lerp(CP[j][1],CP[k][1],f)],Q=[lerp(OP[j][0],OP[k][0],f),lerp(OP[j][1],OP[k][1],f)],L=[lerp(LP[j][0],LP[k][0],f),lerp(LP[j][1],LP[k][1],f)],O=[-190,L[1]-46],cv=(A,Z,s)=>[...Array(9)].map((_,m)=>{const u=.03+m/8*.89;return[lerp(A[0],Z[0],u),lerp(A[1],Z[1],u)+Math.sin(u*6.283)*7*s+(r()-.5)]});(i%2?a:b).push(cv(P,Q,1),cv(L,O,-1))}M.lines(c,a,{color:'#74451a',w:2,a:.4,taper:.5});M.lines(c,b,{color:'#fff6de',w:1.9,a:.52,taper:.5});
   // the roof of the furcation: tubules fan up toward the chamber floor, a skin of cementum lines the arch
   const fl=G.smooth([[738,930],[716,820],[660,690],[560,440]],false)[0],fr=G.smooth([[886,930],[916,820],[976,690],[1090,440]],false)[0],mixP=(k)=>[[...fl.map(([x,y])=>[lerp(x,812,k),y]),...fr.map(([x,y])=>[lerp(x,812,k),y]).reverse()]];M.cut(c,mixP(0),{color:'#f6e0b2',to:'#e6c48c',lift:3,rough:.8,rim:.5});M.cut(c,mixP(.24),{color:'#fbeac6',to:'#eed2a0',lift:4,rough:.8,rim:.7});M.cut(c,mixP(.5),{color:'#fff4da',to:'#f6e2ba',lift:4,rough:.8,rim:.7});
   const v1=[],v2=[];for(let i=0;i<=74;i++){const u=i/74,x0=lerp(742,882,u),x1=lerp(566,1084,u),p=[...Array(9)].map((_,m)=>{const q=m/8;return[lerp(x0,x1,Math.pow(q,1.35))+Math.sin(q*6.283)*4+(r()-.5),lerp(915,440,q)]});(i%2?v1:v2).push(p)}M.lines(c,v1,{color:'#74451a',w:1.9,a:.36,taper:.6});M.lines(c,v2,{color:'#ffffff',w:1.8,a:.6,taper:.6});
   M.cut(c,G.offset(FX,31),{color:'#e2bd84',to:'#b98a4c',lift:9,rough:.7,rim:1.3});for(const k of[20,10])line(c,G.offset(FX,k)[0],{color:'#7a5224',w:1.5,a:.22});
   M.cut(c,canal(0,15),{color:'#fff1d0',to:'#e8c78e',lift:7,rough:.6,rim:1.4})}});
 const lum=k=>S.paper(canal(k),{color:'#2b110d',lift:0,thick:0,rim:0,shadow:0,plies:0,rough:.5,res:1.1,seed:11,paint:c=>{const g=c.createLinearGradient(230,0,540,0);g.addColorStop(0,'#170806');g.addColorStop(.5,'#46201a');g.addColorStop(1,'#200d0a');c.fillStyle=g;c.fillRect(100,440,600,1080);const r=rng(4);for(let i=0;i<240;i++){c.fillStyle=r()>.6?'rgba(190,132,80,.32)':'rgba(110,60,42,.7)';c.beginPath();c.ellipse(210+r()*330,450+r()*1010,2+r()*6,1.6+r()*4,r()*3,0,7);c.fill()}M.hole(c,canal(k),{color:'rgba(0,0,0,0)',depth:20,rough:.5})}});
 const l=[0,1,2,3].map(lum),wd=[52,72,88,106],files=wd.map((w,k)=>free(S,[-w-20,-1010,w+20,12],c=>twist(c,{L:1000,w:y=>w*.9+y*.014,pitch:.26,tip:.2,ph:.4+k*.5}),{x:Rk(YM,k)-wd[k]-1,y:1470,rot:.5,lift:18,res:1.05,tex:.45}));
 MZ.add(on,air,tooth,...l,...files);
 // fine dentin dust comes off the wall with every pass
 const DT=[],dust=S.dyn((c,t)=>{for(const[t0,k]of DT){const u=t-t0;if(u<0||u>1.1)continue;const r=rng(31+k*7);for(let i=0;i<46;i++){const y0=lerp(760,1330,r()),vx=-(30+r()*120),z=1.6+r()*3.2,d=r()*.25,v=clamp((u-d)/.85);if(v<=0)continue;const X=Rk(y0,k+1)-6+vx*v,Y=y0+20*v+420*v*v;c.globalAlpha=clamp((1-v)*3);c.fillStyle=r()>.5?'#fff3d4':'#e3bd80';c.beginPath();c.arc(X,Y,z,0,7);c.fill()}c.globalAlpha=1}});MZ.add(dust);
 // the wall gauge: a straight gold dimension line with end ticks, from the canal wall to the furcation side
 const GA=track(S.group({}),{x:401});
 const span=S.dyn((c,t)=>{if(t<tM+.3)return;const a=clamp((t-tM-.3)/.25),xl=GA.get('x',t),xr=700;c.globalAlpha*=a;c.lineCap='round';
  
  for(const[o,f,w]of[[4,'rgba(40,16,4,.5)',12],[0,'#ffcf4a',9]]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(xl+5,YM+o);c.lineTo(xr-5,YM+o);c.moveTo(xl+5,YM-34+o);c.lineTo(xl+5,YM+34+o);c.moveTo(xr-5,YM-34+o);c.lineTo(xr-5,YM+34+o);c.stroke()}c.globalAlpha=1});
 const plateArt=s=>free(S,[-226,-86,230,98],c=>{cut(c,G.rrect(-220,-80,440,160,26),{color:'gold',lift:0,rough:.3,th:7});cut(c,G.rrect(-208,-68,416,136,18),{color:'#1f3f86',to:'#0f1f4c',lift:3,rough:.4});proud(c,s,0,40,110,{color:'#fffaf0',to:'#ffe7a6',edge:'#0a1330',th:5,max:392,lift:5})},{x:0,y:0,lift:24,res:1.5});
 const PL=S.group({x:836,y:1244}),p1=plateArt('1 mm'),p2=plateArt('0.6 mm');PL.add(p1,p2);const nF=S.tag('Furcation',{x:852,y:716,size:54,color:'gold'}),nC=S.tag('Canal',{x:318,y:716,size:54,color:'cream'});const loc=free(S,[-76,-116,80,122],c=>{cut(c,G.rrect(-70,-110,140,220,16),{color:'gold',lift:0,rough:.3,th:5});cut(c,G.rrect(-63,-103,126,206,11),{color:'#1f3f86',to:'#0f1f4c',lift:2,rough:.4});cut(c,G.tf(G.svg(D.lowerMolar),{s:.29,y:-4}),{color:'#fff6e0',to:'#e2c48e',lift:3,rough:.4});c.strokeStyle='#ffcf4a';c.lineWidth=5;c.strokeRect(-36,8,40,27)},{x:112,y:906,lift:20,res:1.8});
 MZ.add(span,nC,nF,PL,loc,off);loc.from(tM+.36,{s:.3,a:0},.3,'back');
 S.nodes=S.nodes.filter(n=>n!==rim);S.nodes.push(rim);rim.o.order=44.62;rim.show(tM-.1).hide(x9+.6);
 // ---- timing: the lens opens, the gauge closes on one millimetre
 const e=tM-.06;MZ.show(e);RAD.to(e,{r:1180,cx:540,cy:1000},.56,'io');S.sfx(e,'whoosh',.7);MZ.to(e,{s:1},.01);
 files[0].show(e).to(e,{y:1470},.01);const g0t=e+.3;PL.from(g0t+.1,{x:'+=420'},.36,'back');S.sfx(g0t+.3,'tick',.6);
 const T=[tb,tf,tt].map((t,i)=>Math.max(t,e+.62+i*.3));T.forEach((t,i)=>{const p=files[i],q=files[i+1];p.exit(t-.16,{y:'-=1050'},.15,'in');q.show(t-.04).set(-1,{y:420}).to(t-.04,{y:1470},.2,'out');S.sfx(t+.1,'slide',.55);l[i+1].from(t+.1,{a:0},.07,'out');DT.push([t+.08,i]);S.sfx(t+.14,'tear',.35);MZ.to(t+.1,{x:7},.05,'out').to(t+.15,{x:0},.3,'back')});
 const t6=Math.max(td,T[2]+.34);GA.to(t6+.1,{x:521},.3,'back');p1.exit(t6,{fold:90},.1,'in');p2.from(t6+.1,{fold:-90},.2,'back');S.sfx(t6+.1,'flip',.6);PL.to(t6+.1,{s:1.1},.14,'out').to(t6+.24,{s:1},.3,'back');
 // the furcation lights up
 const arcG=S.dyn((c,t)=>{const u=clamp((t-tF)/.35);if(u<=0)return;const p=ARC.filter(q=>q[1]<1125);const n=Math.max(2,Math.floor(p.length*E.out(u)));c.lineCap='round';c.lineJoin='round';for(const[w,f]of[[30,'rgba(255,214,98,.28)'],[9,'#ffd45c']]){c.lineWidth=w;c.strokeStyle=f;c.beginPath();p.slice(0,n).forEach(([x,y],i)=>i?c.lineTo(x+5,y+5):c.moveTo(x+5,y+5));c.stroke()}});MZ.kids.splice(MZ.kids.indexOf(PL),0,arcG);S.nodes=S.nodes.filter(n=>n!==arcG);arcG.parent=MZ;S.sfx(tF,'pop',.4);nC.from(e+.34,{s:.3,a:0},.3,'back');nF.from(e+.44,{s:.3,a:0},.3,'back').to(tF,{s:1.14},.14,'out').to(tF+.14,{s:1},.34,'back');
 // and the lens closes again
 RAD.to(x9,{r:0,cx:890,cy:1010},.5,'io');MZ.hide(x9+.5);S.sfx(x9,'whoosh',.5);
}
// ================= b9: the next file waits for a reason =================
{const t0=B.b9.t0,x9=t0-.42,tg=at('b9','go')-.06,tO=at('b9','only')-.08,tR=at('b9','reason')-.16,tY=at('b9','you')-.06,tN=at('b9','name')-.06,tE=B.b9.t1+.25,TX=236;
 // the infected molar once more, nearer: size 40 (+4, black handle) is held just above the access cavity
 const J=jawSet(44.44,-9),JG=J.JG;JG.set(-1,{x:TX,y:1437,s:1.03});JG.show(x9-.1);
 const gl=S.glow({x:TX,y:850,r:360,color:'#8fb6ff',a:.5,order:44.445});gl.show(x9-.1);
 const f4=handFile(4,TX+8,1088,{s:.9,order:44.45});f4.from(tg+.1,{y:'-=600'},.5,'out').to(tg+.62,{y:'-=14'},.25,'out').to(tg+.87,{y:'+=14'},.4,'sine');S.sfx(tg+.15,'slide',.5);
 const wait=S.group({x:92,y:784,order:44.455});wait.add(S.tag('+4',{x:0,y:0,size:72,color:'gold'}));wait.from(tg+.4,{x:'-=260'},.34,'back');S.sfx(tg+.45,'tap',.5);
 const C=S.group({order:44.46});C.show(x9-.1);C.add(card(470,540,740,920,CREAMY),S.dyn(c=>{c.strokeStyle='#c8973f';c.globalAlpha=.6;c.lineWidth=3;c.beginPath();c.moveTo(490,560);c.lineTo(490,1450);c.stroke()}));
 const hd=word('Reason?',775,722,88,INK);C.add(hd);hd.to(tO,{s:1.12},.14,'out').to(tO+.14,{s:1},.3,'back');S.sfx(tO,'pop',.6);
 // what the size depends on, each drawn as the real thing: the canal's shape, the needle that has to reach, the cone that has to fit
 const cs=free(S,[-176,-126,186,142],c=>secArt(c,SEC[1].o,SEC[1].c,41,{RX:160,RY:112}),{x:630,y:880,s:.8,lift:14,res:2}),
  nd=free(S,[-28,-300,64,8],c=>{cut(c,[[[-13,-262],[13,-262],[13,-12],[9,-3],[0,0],[-9,-3],[-13,-12]]],{color:'steel',cyl:'x',lift:0,rough:.1,th:2});hole(c,G.rrect(3,-60,10,42,5),{color:'#16264e',depth:3,rough:0});cut(c,G.rrect(-23,-296,46,40,6),{color:'#f0bd2c',cyl:'x',lift:1,rough:.2,th:2});
   cut(c,G.blob(20,-40,10,7,{seed:2,amp:.05}),{color:'#5aa6ea',to:'#2f7fd4',lift:1,rough:.1});cut(c,G.blob(38,-40,20,14,{seed:3,amp:.06}),{color:'#7cc0f6',to:'#2f7fd4',lift:3,rough:.1})},{x:512,y:1094,rot:68,lift:14,res:2}),
  cn=free(S,[-24,-292,26,8],c=>{cut(c,[[[-5,-4],[-2,0],[2,0],[5,-4],[14,-262],[14,-284],[-14,-284],[-14,-262]]],{color:'#ff9d52',cyl:'x',lift:0,rough:.2,th:2});cut(c,G.rrect(-15,-258,30,15,3),{color:'#2b2e38',cyl:'x',lift:1,rough:.1});cut(c,G.rrect(-15,-236,30,5,2),{color:'#2b2e38',cyl:'x',lift:1,rough:.1})},{x:512,y:1272,rot:68,lift:14,res:2});
 [[cs,'Canal',880,tR+.02],[nd,'Irrigation',1052,tY+.06],[cn,'Obturation',1226,tN+.04]].forEach(([p,s,y,t])=>{const w=S.text(s,{x:782+measure(s,54,700)/2,y,size:54,color:INK,lift:4,sh:.35});C.add(p,w);p.from(t,{s:.2,a:0},.36,'back');w.from(t+.06,{x:'+=60',a:0},.3,'soft');S.sfx(t+.04,'tap',.5)});
 // named, so it goes down
 f4.to(tE,{y:'+=170'},.4,'in');S.sfx(tE+.05,'slide',.5);S.sfx(tE+.4,'thud',.7);JG.to(tE+.4,{y:'+=6'},.05,'out').to(tE+.45,{y:'-=6'},.3,'back');
 S.cam.to(t0+.5,{s:1.012,y:-3},2.6,'sine');
}

};
