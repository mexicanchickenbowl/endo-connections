// 26 Sealer puff: badge of honor?  One prize rosette (100 stitches = 100%) whose puff is followed from the award to the recall film.
// Badge units: felt disc R 300, stitches at R 276, root apex at (0,-20). Left badge = puff, right badge = no puff, all the way through.
module.exports=(S,T)=>{
const{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,createCanvas,font}=T,B=S.B,at=(b,w,n)=>S.at(b,w,n),RAD=Math.PI/180,C=c=>PAL[c]||c;
S.world('house',{gx:900,gy:420});{const k=S.nodes.length;S.dust({n:14});S.nodes.slice(k).forEach(n=>n.o.order=-300)}
const GOLD='#f4bd3f',DULL='#8291ac',DARK='#3b4768',SKYB='#74b6f7',RED='#ea4f52',ORANGE='#f08a3e',CREAM='#fdf5e2',P=(sh,o={})=>S.paper(sh,{px:0,py:0,...o});

// ---------- drawing helpers for the liquid and light layers ----------
const grain=(()=>{const n=200,c=createCanvas(n,n),x=c.getContext('2d'),r=rng(77);for(let i=0;i<5200;i++){x.fillStyle=r()>.5?`rgba(255,255,255,${.05+r()*.12})`:`rgba(10,6,20,${.05+r()*.13})`;x.fillRect(r()*n,r()*n,1+r()*2.2,1+r()*1.4)}return c})();
let gp0=null;const speck=(c,a=.8)=>{gp0=gp0||c.createPattern(grain,'repeat');c.save();c.globalAlpha*=a;c.fillStyle=gp0;c.fillRect(-1400,-1400,2800,2800);c.restore()};
const poly=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
const line=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))};
// a shape sunk into the sheet
const recess=(c,p,fill,deep='rgba(20,6,8,.7)')=>{c.save();poly(c,p);c.clip();c.fillStyle=fill;c.fillRect(-1400,-1400,2800,2800);speck(c,.7);c.shadowColor=deep;c.shadowBlur=16;c.shadowOffsetX=6;c.shadowOffsetY=9;c.fillStyle='#000';c.beginPath();c.rect(-1600,-1600,3200,3200);p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill('evenodd');c.restore()};
// a shape lying on the sheet
const raised=(c,p,fill,{sh=.4,edge='rgba(70,44,16,.45)',lw=2}={})=>{c.save();c.translate(5,8);c.fillStyle=`rgba(8,8,24,${sh})`;poly(c,p);c.fill();c.restore();c.save();poly(c,p);c.fillStyle=fill;c.fill();c.clip();speck(c,.7);c.restore();if(lw){c.save();poly(c,p);c.lineWidth=lw;c.strokeStyle=edge;c.stroke();c.restore()}};
const thread=(c,p,w=7,col=GOLD)=>{c.save();c.lineCap=c.lineJoin='round';c.save();c.translate(4,7);line(c,p);c.lineWidth=w;c.strokeStyle='rgba(6,8,24,.38)';c.stroke();c.restore();line(c,p);c.lineWidth=w;c.strokeStyle=mix(col,'ink',.42);c.stroke();c.lineWidth=w*.72;c.strokeStyle=C(col);c.stroke();c.setLineDash([w*1.1,w*.9]);c.lineWidth=w*.3;c.strokeStyle='rgba(255,248,214,.8)';c.stroke();c.restore()};
const bez=(a,b,c1,d,n=26)=>[...Array(n+1)].map((_,i)=>{const t=i/n,u=1-t;return[0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c1[k]+t*t*t*d[k])});
const clipTo=(sub,cl)=>{let o=sub,A=0;for(let i=0;i<cl.length;i++){const p=cl[i],q=cl[(i+1)%cl.length];A+=p[0]*q[1]-q[0]*p[1]}const g=A>0?1:-1;for(let i=0;i<cl.length&&o.length;i++){const a=cl[i],b=cl[(i+1)%cl.length],f=p=>g*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])),n=[];for(let j=0;j<o.length;j++){const p=o[j],q=o[(j+1)%o.length],u=f(p),v=f(q);if(u>=0)n.push(p);if(u*v<0){const k=u/(u-v);n.push([lerp(p[0],q[0],k),lerp(p[1],q[1],k)])}}o=n}return o};

// ---------- the stitched ring: one stitch is one percent ----------
const sprites={},SW=30,SH=58;
const sprite=(col,w,h)=>{const key=col+w+'_'+h;if(sprites[key])return sprites[key];const k=2.4,c=createCanvas(SW*k,SH*k),x=c.getContext('2d');x.scale(k,k);x.translate(SW/2,SH/2);
 x.save();x.shadowColor='rgba(2,6,24,.75)';x.shadowBlur=5*k;x.shadowOffsetX=1.5*k;x.shadowOffsetY=2.5*k;x.fillStyle=mix(col,'ink',.45);x.beginPath();x.roundRect(-w/2+.6,-h/2+1.6,w,h,w/2);x.fill();x.restore();
 x.beginPath();x.roundRect(-w/2,-h/2,w,h,w/2);const g=x.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,mix(col,'white',.34));g.addColorStop(.45,C(col));g.addColorStop(1,mix(col,'ink',.26));x.fillStyle=g;x.fill();x.save();x.clip();x.lineWidth=1.3;for(let y=-h;y<h;y+=5.4){x.strokeStyle='rgba(20,14,30,.2)';x.beginPath();x.moveTo(-w,y+6);x.lineTo(w,y-6);x.stroke();x.strokeStyle='rgba(255,255,255,.24)';x.beginPath();x.moveTo(-w,y+8);x.lineTo(w,y-4);x.stroke()}x.restore();
 return sprites[key]=c};
const mkRing=({R=276,n=100,init=DULL,w=12.4,h=40,slant=12}={})=>{const r={ev:[],pull:()=>null,n,R};
 // flip `count` stitches clockwise from stitch `from` to a colour (null takes them out)
 r.wave=(t,d,from,count,c)=>{r.ev.push({t,d,from,count,c});return r};
 r.pos=(i,k=R)=>{const q=(i+.5)/n*2*Math.PI;return[k*Math.sin(q),-k*Math.cos(q)]};
 r.look=(i,t)=>{let cur=init,prev=init,te=-1e9;for(const e of r.ev){const k=((i-e.from)%n+n)%n;if(k>=e.count)continue;const u=e.t+e.d*k/e.count;if(t>=u&&u>=te){prev=cur;cur=e.c;te=u}}return{cur,prev,u:clamp((t-te)/.26)}};
 r.node=S.dyn((c,t)=>{c.imageSmoothingQuality='high';for(let i=0;i<n;i++){const{cur,prev,u}=r.look(i,t),col=u<.5?prev:cur;if(!col)continue;let sx=cur===prev?1:Math.abs(Math.cos(Math.PI*u)),sy=1+(cur===prev?0:.35*Math.sin(Math.PI*u));if(sx<.04)continue;const q=(i+.5)/n*360,[x,y]=r.pos(i),pl=r.pull(i,t);c.save();c.translate(x+(pl?pl[0]:0),y+(pl?pl[1]:0));c.rotate((q+slant+(pl?pl[2]:0))*RAD);c.scale(sx,sy);c.drawImage(sprite(col,w,h),-SW/2,-SH/2,SW,SH);c.restore()}});
 return r};

// ---------- root tip, apex at 0,0 ----------
const RT=[[-172,-1000],[-160,-620],[-142,-390],[-122,-240],[-95,-124],[-62,-50],[-28,-9],[6,0],[38,-11],[70,-52],[101,-126],[126,-242],[144,-392],[160,-620],[170,-1000]];
const rootOut=G.smooth(RT,false)[0],rootIn=G.smooth(RT.map(([x,y])=>[x*.82,y>-40?y-20+Math.abs(x)*.05:y-14]),false)[0];
const cHW=y=>{const T0=[[60,14],[0,12],[-16,9],[-44,14],[-120,20],[-240,26],[-620,38],[-1000,48]];for(let i=1;i<T0.length;i++)if(y>=T0[i][0])return lerp(T0[i][1],T0[i-1][1],clamp((y-T0[i][0])/(T0[i-1][0]-T0[i][0])));return 48},cX=y=>6*Math.exp(Math.min(0,y)/130);
const canalPoly=(y0,y1)=>{const a=[],b=[];for(let y=y0;y<=y1;y+=6){a.push([cX(y)-cHW(y),y]);b.unshift([cX(y)+cHW(y),y])}return[...a,...b]};
const drawGP=(c,tip,y0)=>{const a=[],b=[],hw=q=>q<12?Math.sqrt(Math.max(0,1-((12-q)/12)**2))*11:Math.min(11+(q-12)*.046,42);for(let y=y0;y<=tip+.01;y+=Math.min(6,Math.max(1,tip-y||1))){a.push([cX(Math.min(y,0))-hw(tip-y),y]);b.unshift([cX(Math.min(y,0))+hw(tip-y),y]);if(tip-y<.5)break}
 const p=[...a,...b];c.save();c.translate(5,6);c.fillStyle='rgba(30,10,4,.35)';poly(c,p);c.fill();c.restore();c.save();poly(c,p);const g=c.createLinearGradient(-34,0,34,0);g.addColorStop(0,'#ffb072');g.addColorStop(.42,ORANGE);g.addColorStop(1,'#c9602a');c.fillStyle=g;c.fill();c.clip();c.lineWidth=2;for(let k=0;k<60;k++){const y=tip-16-k*19;if(y<y0)break;c.strokeStyle='rgba(140,56,14,.34)';c.beginPath();c.moveTo(-50,y-7);c.quadraticCurveTo(0,y+7,60,y-7);c.stroke()}speck(c,.8);c.restore()};
// clip: polygon that limits the art (the badge window), or none
const mkRoot=({clip=null,gpTip=-26,lift=12,pdl=false}={})=>{const g=S.group(),cut=p=>clip?clipTo(p,clip):p,y0=clip?-330:-1000;g.set(-1,{gp:gpTip,tear:0});
 if(pdl)g.add(P([rootOut.map(([x,y])=>[x*1.075+(x>0?4:-4),y+11])],{color:'pdl',lift:1,thick:0,rim:0,shadow:0}));
 g.add(P([cut(rootOut)],{color:'#dfba78',to:'#b98f52',lift,thick:5,res:1.4,paint:c=>{const r=rng(12);c.strokeStyle='rgba(112,70,30,.26)';c.lineWidth=2.6;for(let i=0;i<34;i++){const y=-1000+i*30+r()*10;c.beginPath();c.moveTo(-190,y-16);c.quadraticCurveTo(0,y+30,190,y-18);c.stroke()}}}),
  P([cut(rootIn)],{color:'#f7e4b8',to:'#e8c78f',lift:1,thick:0,rim:-1,shadow:0,res:1.4,paint:c=>{c.lineWidth=1.5;for(let i=0;i<74;i++){const y=-1010+i*14;for(const s of[-1,1]){c.strokeStyle=`rgba(150,100,48,${.10+.08*((i*7)%5)/5})`;c.beginPath();c.moveTo(s*24,y);c.bezierCurveTo(s*66,y+4,s*96,y+28,s*170,y+34);c.stroke()}}}}));
 const mouth=canalPoly(y0,3);
 g.add(S.dyn((c,t)=>{const tip=g.get('gp',t),tr=g.get('tear',t);c.save();if(clip){poly(c,clip);c.clip()}recess(c,mouth,'#f4e7c8','rgba(90,50,14,.8)');
  if(tr>0){c.fillStyle='#5a2a1c';for(const[s,h,w]of[[-1,34,17],[1,40,20],[-1,18,26],[1,16,27]]){c.beginPath();c.moveTo(6+s*8,2);c.lineTo(6+s*(9+w*tr),-h*tr);c.lineTo(6+s*(10+w*.35*tr),3);c.closePath();c.fill()}}
  drawGP(c,tip,y0);c.restore()}));
 return g};

// ---------- the puff: icing squeezed out of the apex, neck at 0,0 ----------
const cloud=(cs,cx,cy,n=150)=>[[...Array(n)].map((_,i)=>{const q=i/n*2*Math.PI,dx=Math.cos(q),dy=Math.sin(q);let b=6;for(const[x,y,r]of cs){const X=x-cx,Y=y-cy,p=dx*X+dy*Y,d=p*p-(X*X+Y*Y-r*r);if(d>0)b=Math.max(b,p+Math.sqrt(d))}return[cx+dx*b,cy+dy*b]})];
const PF=[[0,2,13],[1,20,23],[-66,76,42],[-20,104,50],[46,100,50],[82,66,36],[-38,44,34],[2,60,62],[38,46,34]];
const mkPuff=(o={})=>{const g=S.group(o);g.add(P(cloud(PF,4,62),{color:'#f4ead0',to:'#d3bb8c',lift:14,thick:6}));
 [[80,64,31,'#f3e8cd','#d8c190',2],[-64,74,36,'#f8f0dc','#e2cfa4',1],[-18,103,43,'#f6edd6','#dfcb9d',3],[46,98,43,'#fbf4e2','#e6d5ac',4],[-14,58,51,'#fffaf0','#efe1bf',5],[38,52,31,'#fdf7e8','#ecdcb6',6]].forEach(([x,y,r,a,b,s])=>g.add(P(G.blob(x,y,r,r*.95,{seed:s,amp:.05}),{color:a,to:b,lift:5,thick:3,paint:c=>{c.strokeStyle='rgba(168,132,76,.28)';c.lineWidth=2.4;c.beginPath();c.arc(x-r*.1,y-r*.05,r*.62,.3,2.2);c.stroke()}})));return g};

// ---------- the lesion, centred on 0,0 ----------
const mkLesion=(o={})=>{const g=S.group(o);g.add(P(G.blob(0,0,128,116,{seed:5,amp:.1}),{color:'#c04a45',to:'#7e2329',lift:10,thick:5}),P(G.blob(2,2,108,97,{seed:6,amp:.12}),{color:'#8f2a30',to:'#64171f',lift:2,thick:2}),P(G.blob(4,6,74,66,{seed:9,amp:.16}),{color:'#5d141c',to:'#430d15',lift:1,thick:0,rim:-1,paint:c=>{const r=rng(4);for(let i=0;i<26;i++){c.fillStyle=`rgba(214,96,86,${.2+r()*.25})`;c.beginPath();c.arc(-60+r()*128,-56+r()*120,3+r()*6,0,7);c.fill()}}}));return g};

// ---------- the badge ----------
const WIN=G.ellipse(0,0,247,247,96)[0],APY=-20;
const mkBadge=({x=540,y=965,s=1,z=0,puff=true,init=DULL}={})=>{const g=S.group({x,y,s,z}),sw=S.group({py:-300}),b={g,sw};g.add(sw);b.back=S.group();
 b.felt=P(G.ellipse(0,0,300,300,140),{color:'#21356a',to:'#131f42',lift:26,thick:10,rough:1,paint:c=>{const r=rng(31);for(let i=0;i<1700;i++){const a=r()*6.283,q=Math.sqrt(r())*305,l=5+r()*10,b0=r()*6.283,X=q*Math.cos(a),Y=q*Math.sin(a);c.strokeStyle=r()>.5?'rgba(130,164,226,.16)':'rgba(4,8,28,.22)';c.lineWidth=1.3;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+l*.6*Math.cos(b0)+3,Y+l*.6*Math.sin(b0),X+l*Math.cos(b0),Y+l*Math.sin(b0));c.stroke()}}});
 b.lip=P(G.ellipse(0,0,253,253,120),{color:'#3f69b8',to:'#2a4a8c',lift:3,thick:3,rough:.6});
 b.inner=P(G.ellipse(0,0,246,246,120),{color:'#30589f',to:'#1c3566',lift:0,thick:0,rim:-1.5,rough:.4,shadow:0,paint:c=>{c.strokeStyle='rgba(190,214,255,.07)';c.lineWidth=2;for(let i=-60;i<60;i++){c.beginPath();c.moveTo(i*12-260,-260);c.lineTo(i*12+260,260);c.stroke()}const q=c.createRadialGradient(0,20,20,0,20,250);q.addColorStop(0,'rgba(150,190,250,.34)');q.addColorStop(1,'rgba(150,190,250,0)');c.fillStyle=q;c.fillRect(-260,-260,520,520)}});
 b.plate=S.group();b.plate.add(b.felt,b.lip,b.inner);b.hollow=P(G.blob(4,APY+44,118,106,{seed:5,amp:.1}),{color:'#13234a',lift:0,thick:0,rim:-1,shadow:0}).hide(-9);
 b.les=mkLesion({x:4,y:APY+44});b.root=mkRoot({clip:WIN.map(([a,c])=>[a,c-APY])});b.root.k.y=[{t:-1e9,d:0,a:APY,b:APY,e:E.lin}];b.art=S.group();b.art.add(b.root);
 b.ring=mkRing({init});b.mid=S.group();sw.add(b.back,b.plate,b.hollow,b.les,b.mid,b.art);if(puff){b.puff=mkPuff({x:6,y:APY-2});sw.add(b.puff)}sw.add(b.ring.node);return b};

// ================= b1: the award that is not one =================
const t1={puff:at('b1','puff'),isnt:at('b1',"isn't"),badge:at('b1','badge'),honor:at('b1','honor.')};
// glory rays
const rays=S.dyn((c,t)=>{c.globalCompositeOperation='screen';const n=22;for(let i=0;i<n;i++){const a=(i/n*360+t*7)*RAD,w=(i%2?4.2:6.4)*RAD,g=c.createRadialGradient(0,0,200,0,0,820);g.addColorStop(0,'rgba(255,206,104,.62)');g.addColorStop(.55,'rgba(255,190,84,.22)');g.addColorStop(1,'rgba(255,190,84,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,820,a-w,a+w);c.closePath();c.fill()}c.globalCompositeOperation='source-over'},{x:540,y:965,z:-200});
rays.exit(t1.badge,{a:0},.7,'io');
const H=mkBadge({x:540,y:962,s:.92,z:20,init:GOLD});H.les.t0=1e9;
{const ruff=[];for(let i=0;i<264;i++){const q=i/264*2*Math.PI,r=334+15*Math.abs(Math.sin(q*22));ruff.push([r*Math.cos(q),r*Math.sin(q)])}
 const tail=d=>{const g=S.group({x:d*86,y:236,rot:-d*13});g.add(P([[[-66,0],[66,0],[66,380],[0,322],[-66,380]]],{color:'#3f73c4',to:'#24468c',lift:16,thick:5,paint:c=>{c.fillStyle='#f6efdd';c.fillRect(-20,-10,40,420);c.fillStyle=GOLD;c.fillRect(-58,-10,9,420);c.fillRect(49,-10,9,420);const q=c.createLinearGradient(0,0,0,150);q.addColorStop(0,'rgba(6,12,40,.62)');q.addColorStop(1,'rgba(6,12,40,0)');c.fillStyle=q;c.fillRect(-70,0,140,150)}}));return g};
 H.tl=tail(-1);H.tr=tail(1);H.tl.sway({rot:1.6,period:3.4});H.tr.sway({rot:1.8,period:3,phase:.4});
 H.ruff=P([ruff],{color:'#5b8fdd',to:'#2b55a3',lift:18,thick:6,rough:.8,res:1.4,paint:c=>{for(let i=0;i<88;i++){const a=(i/88*360)*RAD;c.fillStyle=i%2?'rgba(8,20,66,.30)':'rgba(214,232,255,.16)';c.beginPath();c.moveTo(0,0);c.arc(0,0,360,a,a+360/88*RAD);c.closePath();c.fill()}}});
 H.back.add(H.tl,H.tr,H.ruff)}
H.g.from(-.6,{y:'+=120',s:.8},1,'soft');H.sw.sway({rot:.9,period:4});
H.puff.set(-1,{s:.5}).to(-.5,{s:.7},t1.puff+.36,'sine').to(t1.puff-.06,{s:1.24},.6,'spring');S.sfx(t1.puff-.06,'pop',.7);
H.root.set(-1,{gp:-110}).to(-.5,{gp:-26},t1.puff+.4,'sine');
// one stitch snaps, the badge slips on its pin
const SN=6;H.ring.wave(t1.isnt-.02,.01,SN,2,null);S.sfx(t1.isnt-.02,'snip',.9);
H.sw.to(t1.isnt,{rot:10.5},.85,'spring');
const loose=S.dyn((c,t)=>{const u=t-t1.isnt+.02;if(u<0)return;const fade=1-clamp((t-t1.honor-.25)/.3);if(fade<=0)return;c.globalAlpha*=fade;const[x,y]=H.ring.pos(SN+1.4,284),g=E.out(clamp(u/.3)),sw=Math.exp(-1.5*u)*Math.cos(8*u)*52+9*Math.sin(t*2.1),r=-H.sw.get('rot',t)*RAD,L=196*g,ro=(a,b)=>[x+a*Math.cos(r)-b*Math.sin(r),y+a*Math.sin(r)+b*Math.cos(r)];thread(c,bez([x,y],ro(30+sw*.1,-34*g),ro(74+sw*.5,L*.5),ro(52+sw,L)).concat(bez(ro(52+sw,L),ro(46+sw,L+16),ro(28+sw,L+22),ro(24+sw,L+8),8)),9)});H.sw.add(loose);
H.ring.wave(t1.badge-.04,t1.honor-t1.badge+.35,SN+2,98,DULL);S.sfx(t1.badge,'flip',.5);
const tf=t1.honor+.02;H.tl.to(tf,{y:'+=620',x:'-=120',rot:'+=70'},.75,'in');H.tl.t1=tf+.75;H.tr.to(tf+.07,{y:'+=640',x:'+=130',rot:'-=60'},.75,'in');H.tr.t1=tf+.82;H.ruff.to(tf+.14,{y:'+=760',rot:26},.8,'in');H.ruff.t1=tf+.95;S.sfx(tf,'drop',.8);
S.headline('b1',{sub:'Does extruded sealer change the outcome?'});
S.coverAt=(t1.isnt+t1.badge)/2+.1;S.coverCam={s:1.16,x:62,y:92};

// ================= b2: the pooled analysis =================
const b2=B.b2.t0,t2={meta:at('b2','meta-analysis,'),teeth:at('b2','teeth'),ex:at('b2','extruded'),fail:at('b2','failed'),heal:at('b2','heal.')},FLOOR=1310,CW=290,XL=500,XR=835,RS=.485,rideY=h=>FLOOR-h-300*RS+9;
const N=mkBadge({x:540,y:962,s:.92,z:14,puff:false,init:DULL});N.les.t0=1e9;N.g.show(b2-.1);
H.sw.to(b2-.15,{rot:0},.6,'soft');H.ring.wave(b2-.1,.3,SN,2,DULL);
H.g.to(b2-.15,{x:XL,y:rideY(0),s:RS},.8,'io');N.g.to(b2-.05,{x:XR,y:rideY(0),s:RS},.85,'io');S.sfx(b2-.1,'whoosh',.5);
const shelf=S.paper(G.rect(-160,FLOOR,1400,190),{color:'#1c2743',to:'#1a2540',z:30,lift:20,thick:3,rough:.7});shelf.from(b2-.1,{y:'+=140'},.6,'out');
const col=(x,label)=>{const g=S.group({x,y:FLOOR+26,z:8});g.base=P(G.rect(-CW/2,0,CW,470),{color:'steel',to:'#a9b8ca',lift:16,thick:5,rough:.7});g.hot=P(G.rect(-CW/2,0,CW,470),{color:'red',to:'#c93f49',lift:0,thick:5,rough:.7,shadow:0});g.lab=S.text(label,{x:0,y:62,size:46,color:'night',lift:0,shadow:0,rim:0,weight:600});g.add(g.base,g.hot,g.lab);g.hot.set(-1,{a:0});return g};
const cP=col(XL,'Puff').show(b2),cN=col(XR,'No puff').show(b2),v=(g,o)=>{const q=S.counter({x:0,y:164,size:122,dp:2,color:'night',lift:0,shadow:0,from:1,...o});g.add(q);return q};
const vP=v(cP),vN=v(cN);
for(const[c0,b]of[[cP,H],[cN,N]]){c0.to(t2.teeth-.1,{y:FLOOR-300},.7,'soft');b.g.to(t2.teeth-.1,{y:rideY(300)},.7,'soft')}S.sfx(t2.teeth-.1,'slide',.6);
H.puff.to(t2.ex,{s:1.55},.22,'out').to(t2.ex+.22,{s:1.24},.5,'spring');
cP.to(t2.fail-.08,{y:FLOOR-396},.75,'back');H.g.to(t2.fail-.08,{y:rideY(396)},.75,'back');cP.hot.to(t2.fail-.08,{a:1},.3,'out');vP.to(t2.fail-.05,{v:1.32},.55,'out');S.sfx(t2.fail-.08,'thud',.7);
// a level line from the shorter column shows the extra 0.32
const lev=S.dyn((c,t)=>{const p=E.out(clamp((t-t2.fail-.35)/.4));if(p<=0)return;c.setLineDash([16,11]);c.lineWidth=5;c.lineCap='round';c.strokeStyle='#1a2238';c.beginPath();c.moveTo(XL+CW/2-8,FLOOR-300);c.lineTo(XL+CW/2-8-(CW-16)*p,FLOOR-300);c.stroke()},{z:12});
// six slips square up into one pooled sheet
const slips=[...Array(6)].map((_,i)=>{const w=172,h=216,q=P(G.rect(-w/2,-h/2,w,h),{color:i%2?'#f6efdd':'#fbf6e8',to:'#e9dcbd',z:32+i,lift:14,thick:3,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-w/2+18,-h/2+20,w*.62,15);c.fillStyle='rgba(42,84,160,.32)';for(let k=0;k<7;k++)c.fillRect(-w/2+18,-h/2+52+k*20,(w-36)*[1,.92,.98,.7,1,.9,.5][k],8);if(i===5){c.fillStyle='rgba(42,84,160,.32)'}}});
 q.set(-1,{x:1260,y:640,rot:50});q.show(t2.meta-.35);q.to(t2.meta-.3+i*.06,{x:170+i*146,y:770+Math.abs(i-2.5)*13,rot:-15+i*6},.45,'soft');q.to(t2.meta+.42,{x:182+i*3,y:930-i*5,rot:(i-2.5)*1.1},.42,'io');return q});S.sfx(t2.meta-.3,'slide',.6);S.sfx(t2.meta+.7,'tap',.6);
const six=S.tag('6 studies',{x:186,y:1085,size:40,color:'cream',z:40}).from(t2.meta+.72,{s:.6,a:0},.35,'back');
const rr=S.text('relative risk of\nnon-healing',{x:184,y:1210,size:38,color:'enamel',weight:600,lift:5,lh:1.18,z:40}).from(t2.teeth+.35,{a:0,y:'+=24'},.4,'out');

// ================= b3: the cohort that disagrees =================
const b3=B.b3.t0,t3={co:at('b3','cohort'),dis:at('b3','disagrees.'),ap:at('b3','apical'),pc:at('b3','80%'),yr:at('b3','year,'),puff:at('b3','puff'),not:at('b3','not.')},TX=[285,795],TY=886,TS=.765;
slips.forEach((q,i)=>q.exit(b3-.1+i*.03,{x:'-=420',rot:-30},.4,'in'));for(const q of[six,rr])q.exit(b3-.1,{a:0,x:'-=160'},.35);lev.exit(b3+.1,{a:0},.3);
const td=t3.dis-.12;cP.to(td-.32,{y:FLOOR-300},.3,'in');H.g.to(td-.32,{y:rideY(300)},.3,'in');
for(const[c0,b,i]of[[cP,H,0],[cN,N,1]]){c0.exit(td,{y:FLOOR+40},.42,'in');b.g.to(td+.02,{x:TX[i],y:TY,s:TS},.75,'soft')}S.sfx(td,'thud',.7);H.puff.to(td+.1,{s:1},.6,'io');shelf.exit(td+.3,{y:'+=160'},.4);
const tg=['Puff','No puff'].map((l,i)=>S.tag(l,{x:TX[i],y:TY+222,size:42,color:i?'steel':'cream',z:44}).from(td+.55+i*.07,{s:.5,a:0},.4,'back'));
for(const b of[H,N]){b.les.t0=t3.ap-.1;b.les.set(t3.ap-.11,{s:.2}).to(t3.ap-.1,{s:1},.7,'spring');b.les.sway({rot:2.5,period:4.2})}S.sfx(t3.ap-.1,'pop',.6);
const cnt=(i,o)=>S.counter({x:TX[i],y:1213,size:130,suffix:'%',color:'yellow',z:42,lift:9,...o});
const n3=[0,1].map(i=>{const q=cnt(i);q.from(t3.pc-.2,{a:0,y:'+=30'},.3,'out');q.to(t3.pc-.1,{v:80},.95,'out');return q});
for(const b of[H,N])b.ring.wave(t3.pc-.12,.95,0,80,GOLD);S.sfx(t3.pc-.1,'slide',.7);
const l3=S.text('fully healed at 1 year',{x:540,y:1297,size:40,color:'enamel',weight:600,lift:5,z:42}).from(t3.pc+.35,{a:0,y:'+=20'},.4,'out');
H.puff.to(t3.puff-.05,{s:1.32},.2,'out').to(t3.puff+.15,{s:1},.6,'spring');S.sfx(t3.puff-.05,'pop',.6);N.root.to(t3.not-.05,{y:APY+20},.18,'out').to(t3.not+.13,{y:APY},.5,'spring');

// ================= b4: two smaller studies, new teeth =================
const b4=B.b4.t0,t4={two:at('b4','two'),full:at('b4','full'),less:at('b4','less'),puff:at('b4','puff,'),main:at('b4','mainly'),les:at('b4','lesion'),there:at('b4','there.')};
for(const q of[...n3,l3])q.exit(b4-.12,{a:0,y:'+=30'},.3);
// both badges turn over: these are different teeth
[H,N].forEach((b,i)=>{const t=t4.two-.1+i*.1;b.g.to(t,{flip:90},.28,'in').set(t+.281,{flip:-90}).to(t+.282,{flip:0},.45,'soft');b.ring.wave(t+.27,.01,0,100,DULL);S.sfx(t,'flip',.5)});
const run=Math.max(.5,t4.less-t4.full);H.ring.wave(t4.full-.05,run,0,51,GOLD);N.ring.wave(t4.full-.05,run*80/51,0,80,GOLD);S.sfx(t4.full,'slide',.6);
const n4=[[51,run],[80,run*80/51]].map(([k,d],i)=>{const q=cnt(i);q.from(t4.full-.1,{a:0,y:'+=30'},.3,'out');q.to(t4.full-.05,{v:k},d,'lin');return q});
n4[0].to(t4.less-.02,{s:1.16},.16,'out').to(t4.less+.14,{s:1},.45,'spring');S.sfx(t4.less,'thud',.6);
const ts=t4.puff-.05;H.ring.wave(ts,.7,51,42,SKYB);H.ring.wave(ts+.7,.15,93,7,DARK);N.ring.wave(ts+.2,.4,80,18,SKYB);N.ring.wave(ts+.62,.1,98,2,DARK);S.sfx(ts,'slide',.5);
const key=(x,c0,s,t)=>{const g=S.group({x,y:1297,z:42}),w=measure(s,38,600);g.add(S.dyn(c=>{c.imageSmoothingQuality='high';for(let k=0;k<3;k++){c.save();c.translate(-w/2-46+k*15,0);c.rotate(12*RAD);c.drawImage(sprite(c0,12.4,40),-SW/2,-SH/2,SW,SH);c.restore()}}),S.text(s,{x:18,y:0,size:38,color:'enamel',weight:600,lift:5}));g.from(t,{a:0,y:'+=20'},.4,'out');return g};
const k4=[key(376,GOLD,'fully healed',t4.full+.15),key(704,SKYB,'still healing',ts)];
for(const b of[H,N])b.les.to(t4.les-.08,{s:1.34},.35,'back').to(t4.les+.4,{s:1.12},.5,'sine');S.sfx(t4.les-.08,'pop',.6);

// ================= b5: is it the lesion? =================
const b5=B.b5.t0,t5={trial:at('b5','trial'),rnd:at('b5','randomized'),puffs:at('b5','puffs,'),so:at('b5','so'),les:at('b5','lesion'),self:at('b5','itself'),rsn:at('b5','reason.')},HX=356,HY=968,HS=1.05;
for(const q of[...n4,...k4,...tg])q.exit(b5-.14,{a:0,y:'+=40'},.3);
N.g.to(b5-.1,{y:1900,rot:46},.8,'in');N.g.t1=b5+.7;S.sfx(b5-.05,'drop',.6);S.cam.to(b5-.02,{y:44},.9,'soft');H.g.to(b5-.02,{x:HX,y:HY,s:HS},.9,'soft');H.ring.wave(b5,.6,0,100,DULL);
// the coin nobody has flipped
{const coin=S.group({x:866,y:900,z:34}),face=(pf)=>{const g=S.group();g.add(P(G.ellipse(0,0,158,158,110),{color:'gold',to:'gold2',lift:22,thick:9}),P(G.ellipse(0,0,132,132,90),{color:'#ffe19a',to:'#e4ae3a',lift:0,thick:0,rim:-1.6,shadow:0}));
  const cl=G.ellipse(0,0,130,130,80)[0],s=.62,r=mkRoot({clip:cl.map(([a,b])=>[a/s,(b+14)/s]),lift:7});r.k.s=[{t:-1e9,d:0,a:s,b:s,e:E.lin}];r.k.y=[{t:-1e9,d:0,a:-14,b:-14,e:E.lin}];g.add(r);if(pf)g.add(mkPuff({x:4,y:-15,s:.62}));return g},A=face(true),Z=face(false);coin.add(Z,A);
 const up=t5.trial-.15,dn=t5.so-.12;coin.show(up);coin.set(up-.01,{y:1560,flip:0}).to(up,{y:900},Math.max(.7,t5.rnd-up+.25),'out').to(up,{flip:1080},Math.max(1.15,t5.puffs-up-.05),'out');S.sfx(up,'whoosh',.5);
 let on=true;A.set(-1,{a:1});Z.set(-1,{a:0});for(let t=up;t<dn;t+=1/120){const k=Math.cos(coin.get('flip',t)*RAD)>0;if(k!==on){on=k;A.set(t,{a:k?1:0});Z.set(t,{a:k?0:1})}}
 const x=P(D.cross,{color:'red',to:'#c33a45',lift:18,thick:6,s:.74,x:88,y:92});coin.add(x);x.from(t5.puffs+.02,{s:2,a:0},.3,'out');S.sfx(t5.puffs+.05,'thud',.6);
 coin.to(dn,{y:1640,rot:-50},.7,'in');coin.t1=dn+.7}
// the lesion steps out from behind the root and holds both strings
const tl=t5.les-.14,PX=(868-HX)/HS,PY=(946-HY)/HS;H.les.to(tl-.05,{x:PX,y:PY,s:1.02},.8,'soft');H.hollow.t0=tl;H.hollow.t1=1e9;S.sfx(tl,'whoosh',.6);
const tug=t=>{const u=t-t5.rsn+.1;return u<0?0:E.back(clamp(u/.35))*(1-clamp((t-B.b6.t0+.15)/.25))};
H.les.to(t5.rsn-.1,{x:PX+24,rot:7},.4,'back');
H.puff.to(t5.rsn-.1,{sx:1.34,rot:-13},.4,'back');S.sfx(t5.rsn-.1,'snip',.5);
H.ring.pull=(i,t)=>{const k=tug(t);if(!k)return null;const d=i-31;if(Math.abs(d)>8)return null;const w=Math.cos(d/9*Math.PI/2)**1.3*k;return[74*w,-16*w,d*5*k]};
const strings=S.dyn((c,t)=>{const off=clamp((t-B.b6.t0+.12)/.3);if(off>=1)return;c.globalAlpha*=1-off;const lx=H.les.get('x',t),ly=H.les.get('y',t),k=tug(t);
 for(const[t0,a,b,sag]of[[tl+.5,[lx-104,ly+4],[lerp(66,112,k),lerp(38,18,k)],lerp(46,0,k)],[t5.self-.02,[lx-84,ly+62],[H.ring.pos(31)[0]+lerp(6,80,k),H.ring.pos(31)[1]+lerp(0,-16,k)],lerp(30,0,k)]]){const p=E.io(clamp((t-t0)/.42));if(p<=0)continue;const m=(u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)+sag*Math.sin(Math.PI*u)];const pts=[...Array(24)].map((_,i)=>m(i/23*p));thread(c,pts,9);if(p>=1){for(const[x,y]of[a,b]){c.fillStyle='#8a5d12';c.beginPath();c.arc(x+1,y+2,12,0,7);c.fill();c.fillStyle=GOLD;c.beginPath();c.arc(x,y,10,0,7);c.fill();c.fillStyle='rgba(255,250,220,.8)';c.beginPath();c.arc(x-3,y-3,3.4,0,7);c.fill()}}}});
H.sw.add(strings);S.sfx(tl+.5,'tick',.5);S.sfx(t5.self,'tick',.5);
const g5=[S.tag('Lesion',{x:878,y:1112,size:44,color:'gold',z:44}).from(tl+.55,{s:.5,a:0},.4,'back'),S.tag('Puff',{x:HX+6,y:1150,size:40,color:'cream',z:44}).from(tl+.85,{s:.5,a:0},.35,'back'),S.tag('Slower healing',{x:772,y:1226,size:40,color:'steel',z:44}).from(t5.self+.35,{s:.5,a:0},.35,'back')];

// ================= b6: gutta-percha is another question =================
const b6=B.b6.t0,t6={gp:b6,past:at('b6','past'),dif:at('b6','different.'),pool:at('b6','pooled'),long:at('b6','long'),worst:at('b6','worst.')},HX6=332,HS6=.98;
H.g.to(b6,{x:HX6,s:HS6},.7,'soft');
for(const q of g5)q.exit(b6-.15,{a:0,y:'+=26'},.25);
H.les.to(b6-.08,{x:1080,y:PY+120,rot:60},.45,'in');H.les.t1=b6+.4;S.sfx(b6-.1,'snip',.7);
H.puff.to(b6-.05,{sx:1,rot:0},.15).to(b6+.12,{s:.02},.4,'in');H.puff.set(b6+.53,{a:0});H.hollow.to(b6,{a:0},.4);H.hollow.t1=b6+.5;
H.root.to(t6.past-.1,{gp:-52},.14,'out').to(t6.past+.04,{gp:112},.5,'back').to(t6.past+.12,{tear:1},.3,'out');S.sfx(t6.past+.1,'tear',.7);H.g.to(t6.past+.1,{y:HY+12},.12,'out').to(t6.past+.24,{y:HY},.4,'spring');
S.cam.to(b6+.1,{s:1.3,x:-176,y:26},1.1,'io').to(t6.pool-.62,{s:1,x:0,y:0},.75,'io');
H.root.to(t6.pool-.3,{gp:-26,tear:0},.4,'io').to(t6.long-.12,{gp:112},.4,'back').to(t6.long+.02,{tear:1},.2,'out');S.sfx(t6.long,'tear',.6);
H.ring.wave(t6.pool-.08,.8,0,81,CREAM);S.sfx(t6.pool,'slide',.5);
H.ring.wave(t6.long-.1,.34,66,14,DARK);H.ring.wave(t6.long-.02,.75,0,66,ORANGE);H.ring.wave(t6.long,.3,81,19,DARK);S.sfx(t6.long,'slide',.6);
const icon=(x,y,tip)=>{const g=S.group({x,y,z:36,s:.5}),r=mkRoot({clip:[[-140,-232],[140,-232],[140,200],[-140,200]],gpTip:tip,lift:10});g.add(r);if(tip>0)r.set(-1,{tear:1});return g};
const num=(y,v,t,c,sz)=>{const q=S.counter({x:788,y,size:sz,suffix:'%',color:c,z:40,lift:9});q.from(t-.12,{a:0,y:'+=30'},.3,'out');q.to(t-.06,{v},.75,'out');return q};
const r6=[num(764,81,t6.pool,CREAM,124),S.text('success within\n2 mm of the apex',{x:792,y:874,size:38,color:'enamel',weight:600,lift:5,lh:1.12,z:40}).from(t6.pool+.2,{a:0,y:'+=20'},.35,'out'),icon(988,818,-26).from(t6.pool-.05,{s:.2,a:0},.45,'back'),
 num(1066,66,t6.long,ORANGE,124),S.text('success with\nlong fills',{x:792,y:1176,size:38,color:'enamel',weight:600,lift:5,lh:1.12,z:40}).from(t6.long+.2,{a:0,y:'+=20'},.35,'out'),icon(988,1112,112).from(t6.long-.05,{s:.2,a:0},.45,'back')];
r6[3].to(t6.worst-.05,{s:1.1},.18,'out').to(t6.worst+.13,{s:1},.45,'spring');

// ================= b7: location =================
const b7=B.b7.t0,t7={puff:at('b7','puff'),lands:at('b7','lands'),mat:at('b7','matters.'),man:at('b7','mandibular'),canal:at('b7','canal'),or:at('b7','or'),sin:at('b7','sinus,'),fil:at('b7','filling'),matl:at('b7','material'),link:at('b7','linked'),ser:at('b7','serious'),harm:at('b7','harm.')};
for(const q of r6)q.exit(b7-.14,{a:0,x:'+=120'},.28);
H.root.to(b7-.05,{gp:-26,tear:0},.35,'io');H.puff.set(t7.puff-.1,{a:1,s:.1}).to(t7.puff-.09,{s:1},.55,'spring');S.sfx(t7.puff-.09,'pop',.6);H.ring.wave(b7-.05,.45,0,100,GOLD);
const JS=.86,JY=900,AX=117,AY=326,TS7=.29,CY=425,tz=t7.lands-.14,dz=1.05;
// the canal and its nerve
const nerve=(c,t,{x0=-1100,x1=1100,y=CY,h=43,press=0,px=AX,bone='#f0d9a8',k=1})=>{const wy=x=>y+9*Math.sin(x/190+.7),n=60,top=[],bot=[];for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n);top.push([x,wy(x)-h]);bot.unshift([x,wy(x)+h])}const tub=[...top,...bot];c.save();c.lineWidth=16*k;c.strokeStyle=bone;poly(c,tub);c.stroke();c.lineWidth=3;c.strokeStyle='rgba(120,78,34,.5)';c.stroke();c.restore();recess(c,tub,'#3c1d18','rgba(8,2,4,.9)');
 const cy=x=>wy(x)+5+press*17*Math.exp(-(((x-px)/82)**2)),hw=x=>15*k-press*5*Math.exp(-(((x-px)/60)**2)),a=[],b=[],m=110;for(let i=0;i<=m;i++){const x=lerp(x0,x1,i/m);a.push([x,cy(x)-hw(x)]);b.unshift([x,cy(x)+hw(x)])}raised(c,[...a,...b],'#f7ca52',{edge:'rgba(130,80,10,.6)',sh:.5});c.lineWidth=2.4;for(const o of[-.42,.05,.5]){c.strokeStyle=o<0?'rgba(255,250,214,.75)':'rgba(160,100,16,.5)';line(c,a.map(([x])=>[x,cy(x)+hw(x)*o+1.5*Math.sin(x/17+o*9)]));c.stroke()}};
const more=(j,u)=>{const i=j.kids.indexOf(j.parts.gum);for(const X of[-796,796]){j.add(S.paper([G.offset(G.svg(D.lowerMolar),9)[0].map(([a,b])=>[a+X,Math.max(b,26)*(u?-1:1)])],{color:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0}));j.kids.splice(i,0,j.kids.pop());j.add(K.tooth(S,{x:X,y:0,s:1,upper:u}))}return j};
const jaw=more(K.jaw(S,{x:540,y:JY,s:JS,pulp:'orange',z:-10,seed:4}),false);jaw.set(-1,{press:0,drip:0});
{const nv=S.dyn((c,t)=>nerve(c,t,{press:jaw.get('press',t)}));jaw.add(nv);jaw.kids.splice(1,0,jaw.kids.pop());
 const nk=S.dyn((c,t)=>{const d=jaw.get('drip',t);if(d<=0)return;const y0=AY-40,y1=lerp(AY+12,CY-8,d),w=12;raised(c,[[AX-w,y0],[AX+w,y0],[AX+w*.9,lerp(y0,y1,.7)],[AX+w*1.5,y1],[AX-w*1.5,y1],[AX-w*.9,lerp(y0,y1,.7)]],'#f3e8cc',{sh:.25})});jaw.add(nk);jaw.kids.splice(jaw.kids.indexOf(jaw.parts.gum)+1,0,jaw.kids.pop());
 const soft=P(G.rect(-1100,600,2200,420),{color:'#a2605c',to:'#7d4448',lift:0,thick:0,shadow:0,res:1}),cort=P(G.hill(566,{amp:7,seed:3,waves:3,x0:-1100,x1:1100}).map(p=>p.map(([x,y])=>[x,Math.min(y,612)])),{color:'#f3dfb0',to:'#dcbd84',lift:5,thick:3,res:1});jaw.add(soft,cort);const two=jaw.kids.splice(-2);jaw.kids.splice(2,0,...two)}
const rg2=mkRing({R:172,init:RED,w:8,h:27}),pf2=mkPuff({x:AX,y:CY-33,s:.5,sx:1.42,sy:.78});jaw.add(pf2,rg2.node);rg2.node.k.x=[{t:-1e9,d:0,a:AX,b:AX,e:E.lin}];rg2.node.k.y=[{t:-1e9,d:0,a:CY-10,b:CY-10,e:E.lin}];
const ax=540+AX*JS,ay=JY+AY*JS,s0=2.4,hx0=HX6+6*HS6,hy0=HY+APY*HS6;
jaw.show(tz);jaw.set(tz-.01,{x:hx0-AX*s0,y:hy0-AY*s0,s:s0,a:0}).to(tz,{a:1},.22,'lin').to(tz,{x:540,y:JY,s:JS},dz,'io');
H.g.to(tz,{x:ax-6*TS7,y:ay-APY*TS7,s:TS7},dz,'io');H.plate.to(tz+.02,{a:0},.3,'lin');H.art.to(tz+.3,{a:0},.3,'lin');H.ring.node.to(tz+.2,{s:1.05},.6);S.sfx(tz,'whoosh',.7);
// into the mandibular canal
const tm=t7.man-.08,cyW=JY+CY*JS;S.cam.to(tm-.35,{s:1.34,x:96,y:206},1.1,'io');
H.g.to(tm+.12,{y:cyW-22},.55,'in');jaw.to(tm+.1,{drip:1},.55,'in').to(tm+.6,{press:1},.35,'back');H.puff.to(tm+.6,{sx:1.42,sy:.78},.3,'back');
H.ring.wave(tm+.55,.4,0,100,RED);S.sfx(tm+.62,'thud',.7);H.ring.node.to(tm+.6,{s:1.22},.16,'out').to(tm+.76,{s:1.05},.5,'spring');
// the page turns: upper molar, roots up, sinus above
const UY=1168,US=.86,up=more(K.jaw(S,{x:540,y:UY,s:US,pulp:'orange',upper:true,z:-14,seed:7}),true),FL=-352;
const floorY=x=>FL+34*Math.cos((x-6)/64)*Math.exp(-(((x-6)/150)**2))*.5+26*Math.cos(x/199*Math.PI)*-1+8*Math.sin(x/47);
up.set(-1,{poke:0});
{const sn=S.dyn((c,t)=>{const a=[];for(let x=-1000;x<=1000;x+=10)a.push([x,floorY(x)]);const p=[...a,[1000,-960],[-1000,-960]];c.save();c.lineWidth=26;c.strokeStyle='#f3dfb2';line(c,a);c.stroke();c.lineWidth=3;c.strokeStyle='rgba(120,78,34,.45)';line(c,a.map(([x,y])=>[x,y+13]));c.stroke();c.restore();const g=c.createLinearGradient(0,-640,0,FL);g.addColorStop(0,'#7fa9df');g.addColorStop(1,'#c9def8');recess(c,p,g,'rgba(16,36,86,.75)');
  c.save();c.lineWidth=11;c.strokeStyle='#e08d98';line(c,a.map(([x,y])=>[x,y-6]));c.stroke();c.lineWidth=3;c.strokeStyle='rgba(255,226,226,.7)';line(c,a.map(([x,y])=>[x,y-9]));c.stroke();c.restore();
  const k=up.get('poke',t);if(k>0){const x=AX,y=floorY(x);c.save();c.beginPath();c.rect(x-34*k,y-16,68*k,32);c.fillStyle='#4b2a1f';c.fill();c.restore();for(const s of[-1,1]){const a=-62*k*RAD,h=[x+s*36,y+8],q=([u,v])=>[h[0]-s*(u*Math.cos(a)),h[1]+u*Math.sin(a)+v];raised(c,[[0,-10],[38,-9],[38,6],[0,8]].map(q),'#f3dfb2',{sh:.25});c.lineWidth=9;c.strokeStyle='#e08d98';line(c,[[0,-14],[38,-13]].map(q));c.stroke()}
   raised(c,[[x-12,-AY+44],[x+12,-AY+44],[x+13,y-10],[x+19,y-44*k],[x-19,y-44*k],[x-13,y-10]],'#f3e8cc',{sh:.2})}});up.add(sn);up.kids.splice(1,0,up.kids.pop());up.add(P(G.rect(-1100,-1040,2200,470),{color:mix('bone','marrow',.12),lift:0,thick:4,res:1,shadow:0}));up.kids.unshift(up.kids.pop())}
const tt=t7.or-.02;jaw.to(tt,{fold:89,y:'-=60'},.32,'in');jaw.set(tt+.321,{a:0});up.show(tt+.32);up.set(tt+.31,{fold:-89}).to(tt+.32,{fold:0},.5,'soft');S.sfx(tt,'flip',.9);
const uax=540+AX*US,uay=UY-AY*US;H.puff.to(tt,{sx:1,sy:1,s:1.1},.3);
H.g.to(tt,{x:uax+6*TS7,y:uay+APY*TS7+20,rot:180},.75,'io');S.cam.to(tt,{s:1.2,x:70,y:-64},.9,'io');
H.ring.wave(tt,.2,0,100,GOLD);H.ring.wave(t7.sin+.18,.35,0,100,RED);up.to(t7.sin+.06,{poke:1},.35,'back');H.g.to(t7.sin+.04,{y:uay+APY*TS7-40},.4,'back');S.sfx(t7.sin+.1,'tear',.7);
// pull back: both danger spots in one picture, upper and lower teeth together
const tp=t7.matl+.02,FS7=.36,YU=868,YL=1096,sx7=540+AX*FS7,sy7=YU-AY*FS7,h7=TS7*FS7/US;
S.cam.to(tp,{s:1,x:0,y:0},.95,'io');up.to(tp,{s:FS7,y:YU},.95,'io');jaw.set(tp-.01,{fold:0,s:FS7,y:1760,a:1}).to(tp+.05,{y:YL},.9,'soft');pf2.show(tp-.01);rg2.node.show(tp-.01);S.sfx(tp,'whoosh',.6);S.sfx(tp+.75,'tap',.6);
H.g.to(tp,{x:sx7+6*h7,y:sy7+APY*h7-16,s:h7},.95,'io');H.puff.to(tp,{s:1.9},.95,'io');H.ring.node.to(tp,{s:1.78},.95,'io');
const spots=[S.tag('sinus',{x:800,y:690,size:36,color:'cream',z:44}).from(tp+.75,{s:.5,a:0},.35,'back'),S.tag('nerve canal',{x:800,y:YL+CY*FS7+2,size:36,color:'cream',z:44}).from(tp+.95,{s:.5,a:0},.35,'back')];
const alarm=[S.glow({x:sx7,y:sy7-22,r:190,color:'red',z:6}),S.glow({x:sx7,y:YL+CY*FS7,r:190,color:'red',z:6})];
for(const q of[t7.link,t7.ser,t7.harm]){H.ring.node.to(q-.05,{s:2.2},.16,'out').to(q+.11,{s:1.78},.36,'spring');rg2.node.to(q-.05,{s:1.24},.16,'out').to(q+.11,{s:1},.36,'spring')}S.sfx(t7.ser,'thud',.6);
for(const g of alarm)g.set(-1,{a:0}).to(t7.link-.08,{a:.35},.3,'out').to(t7.ser-.08,{a:.75},.25,'out').to(t7.harm+.25,{a:.4},.4);

// ================= b8: numb after the anesthetic =================
const b8=B.b8.t0,t8={numb:at('b8','numbness'),out:at('b8','outlasts'),an:at('b8','anesthetic,'),ref:at('b8','refer'),day:at('b8','day.'),one:at('b8','one'),ser:at('b8','series,'),five:at('b8','five'),op:at('b8','operated'),wi:at('b8','within'),h48:at('b8','48'),ful:at('b8','fully'),rec:at('b8','recovered.')};
const tb=b8-.2;S.cam.to(tb-.1,{s:1,x:0,y:0},.7,'io');for(const q of[...alarm,...spots])q.exit(tb-.12,{a:0},.2);up.to(tb-.05,{y:'-=900'},.5,'in');up.t1=tb+.45;jaw.to(tb-.05,{y:'+=800'},.5,'in');jaw.t1=tb+.45;
const SK='#c98f68',SK2='#a76c49',FX=452,FY=962,FS=1.09,face=S.group({x:FX,y:FY,s:FS,z:-6});face.set(-1,{numb:0,heal:0});
const jawLine=G.svg('M-330 -600 C-338 -520 -339 -440 -338 -400 C-342 -210 -334 -70 -296 62 C-250 196 -150 312 0 316 C150 312 250 196 296 62 C334 -70 342 -210 338 -400 C339 -440 338 -520 330 -600Z')[0];
const FORA=[-122,118],WINP=G.smooth([[-300,-92],[-206,-118],[-116,-64],[-74,40],[-84,150],[-150,196],[-226,132],[-276,30]])[0];
{const neck=S.dyn(c=>{const g=c.createLinearGradient(0,250,0,436);g.addColorStop(0,mix(SK2,'night',.3));g.addColorStop(1,'rgba(74,48,42,0)');poly(c,[[-186,150],[186,150],[206,300],[232,440],[-232,440],[-206,300]]);c.fillStyle=g;c.fill()}),ears=P(G.add(G.ellipse(-346,-270,34,70),G.ellipse(346,-270,34,70)),{color:SK2,to:mix(SK2,'night',.15),lift:10}),
 head=P([jawLine],{color:SK,to:SK2,lift:24,thick:7,paint:c=>{const q=(x,y,r,a,w)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${w},${a})`);g.addColorStop(1,`rgba(${w},0)`);c.fillStyle=g;c.fillRect(-500,-500,1000,1000)};q(0,150,150,.26,'255,214,176');q(-210,-150,170,.2,'226,120,92');q(210,-150,170,.2,'226,120,92');
   c.lineCap='round';c.strokeStyle='rgba(96,48,28,.5)';c.lineWidth=7;c.beginPath();c.moveTo(-60,42);c.quadraticCurveTo(0,68,60,42);c.stroke();c.lineWidth=5;c.strokeStyle='rgba(96,48,28,.26)';c.beginPath();c.moveTo(-16,-196);c.quadraticCurveTo(-13,-166,-20,-148);c.moveTo(16,-196);c.quadraticCurveTo(13,-166,20,-148);c.stroke();c.beginPath();c.moveTo(-112,-214);c.quadraticCurveTo(-160,-156,-166,-96);c.moveTo(112,-214);c.quadraticCurveTo(160,-156,166,-96);c.stroke()}}),
 nose=P('M-30 -580 C-34 -500 -34 -440 -36 -380 C-40 -300 -56 -276 -72 -246 C-84 -216 -52 -204 -34 -216 C-18 -200 18 -200 34 -216 C52 -204 84 -216 72 -246 C56 -276 40 -300 36 -380 C34 -440 34 -500 30 -580Z',{color:mix(SK,'white',.1),to:SK2,lift:9,thick:3,paint:c=>{c.fillStyle='rgba(70,30,20,.62)';for(const s of[-1,1]){c.beginPath();c.ellipse(s*36,-222,15,8,s*-.3,0,7);c.fill()}}}),
 ul=P('M-136 -92 C-98 -116 -46 -152 -20 -146 C-10 -143 -5 -136 0 -136 C5 -136 10 -143 20 -146 C46 -152 98 -116 136 -92 C92 -84 42 -88 0 -82 C-42 -88 -92 -84 -136 -92Z',{color:'#ad5f55',to:'#944c46',lift:6,thick:3}),
 ll=P('M-134 -90 C-88 -76 -42 -80 0 -76 C42 -80 88 -76 134 -90 C106 -28 54 -4 0 -4 C-54 -4 -106 -28 -134 -90Z',{color:'#c37a6b',to:'#a55c52',lift:8,thick:4,paint:c=>{c.fillStyle='rgba(255,220,210,.26)';c.beginPath();c.ellipse(0,-50,66,11,0,0,7);c.fill()}});
 // window in the skin: bone, canal, nerve, root tip
 const win=S.dyn((c,t)=>{c.save();poly(c,WINP);c.lineWidth=15;c.strokeStyle='#e9b691';c.stroke();c.restore();c.save();recess(c,WINP,'#e4c38a','rgba(50,20,8,.75)');poly(c,WINP);c.clip();const r=rng(8);for(let i=0;i<60;i++){c.fillStyle='rgba(168,122,66,.7)';c.beginPath();c.ellipse(-310+r()*240,-110+r()*320,4+r()*9,4+r()*6,r()*3,0,7);c.fill()}
   // molar root tip with its fill
   c.save();c.translate(-196,-22);c.rotate(-6*RAD);c.scale(.36,.36);raised(c,rootOut,'#efd6a2',{lw:8});poly(c,canalPoly(-420,0));c.fillStyle='#f4e7c8';c.fill();drawGP(c,-20,-420);c.restore();c.restore();
   const cv=bez([-330,18],[-250,34],[-200,70],FORA),h=20,nrm=(p,i,k)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1]);return[p[i][0]-(b[1]-a[1])/L*k,p[i][1]+(b[0]-a[0])/L*k]};c.save();poly(c,WINP);c.clip();recess(c,[...cv.map((_,i)=>nrm(cv,i,-h)),...cv.map((_,i)=>nrm(cv,i,h)).reverse()],'#3c1d18','rgba(8,2,4,.9)');c.restore();
   });
 const numb=S.dyn((c,t)=>{const k=face.get('numb',t),h=face.get('heal',t);if(k<=0||h>=1)return;c.globalAlpha*=1-h;c.save();c.beginPath();c.arc(FORA[0],FORA[1],k*330,0,7);c.clip();
   const skin=[...bez([0,-2],[-50,-4],[-104,-28],[-134,-90],16),[-110,-66],[-66,40],[-76,154],[-150,206],...jawLine.filter(([x,y])=>x<=0&&x>-150&&y>150).sort((a,b)=>a[0]-b[0]),[0,316]];
   c.save();poly(c,skin);c.fillStyle='rgba(150,198,246,.86)';c.fill();c.clip();speck(c,.8);c.fillStyle='rgba(255,255,255,.55)';for(let y=-90;y<330;y+=26)for(let x=-230;x<4;x+=26){c.beginPath();c.arc(x+(Math.round(y/26)%2?13:0),y,2.8,0,7);c.fill()}c.restore();
   c.beginPath();for(const[i,p]of[[0,bez([-134,-90],[-88,-76],[-42,-80],[0,-76],14)],[1,bez([0,-4],[-54,-4],[-106,-28],[-134,-90],14)]])p.forEach(([x,y],j)=>!i&&!j?c.moveTo(x,y):c.lineTo(x,y));c.closePath();c.fillStyle='#6d9fdc';c.fill();c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.ellipse(-32,-50,34,9,0,0,7);c.fill();c.restore()});
 // nerve with its branches to lip and chin: bright where it works, grey past the puff
 const cord=S.dyn((c,t)=>{const k=face.get('numb',t),h=face.get('heal',t),live=k*(1-h),main=bez([-322,18],[-250,34],[-200,70],FORA),br=[bez(FORA,[-86,96],[-82,26],[-84,-34]),bez(FORA,[-70,110],[-44,40],[-28,-24]),bez(FORA,[-80,150],[-70,190],[-88,232]),bez(FORA,[-60,130],[-30,150],[-26,206])];const col=mix('#f7ca52','#9fb0c9',live),dr=(p,w,cl)=>{c.lineCap=c.lineJoin='round';c.save();c.translate(3,5);line(c,p);c.lineWidth=w;c.strokeStyle='rgba(20,10,20,.4)';c.stroke();c.restore();line(c,p);c.lineWidth=w;c.strokeStyle=mix(cl,'ink',.4);c.stroke();c.lineWidth=w*.74;c.strokeStyle=cl;c.stroke();c.lineWidth=w*.18;c.strokeStyle='rgba(255,252,226,.7)';c.stroke()};for(const b of br)dr(b,8,col);dr(main.slice(11),16,col);c.save();poly(c,WINP);c.clip();dr(main.slice(0,13),16,'#f7ca52');c.restore()});
 face.add(neck,ears,head,nose,ll,ul,win,numb,cord);ll.sway({y:1.5,period:3})}
face.show(tb);face.set(tb-.01,{y:FY+900}).to(tb+.08,{y:FY},.75,'soft');S.sfx(tb,'whoosh',.6);
const pL=[-228,42],pf=(p)=>[FX+p[0]*FS,FY+p[1]*FS];
H.g.to(tb,{x:pf(pL)[0],y:pf(pL)[1],s:.27,rot:360},.85,'io');H.puff.to(tb+.2,{s:1,sx:1,sy:.9},.4);H.ring.node.to(tb+.2,{s:1.05},.3);
face.to(t8.numb-.1,{numb:1},.9,'out');S.sfx(t8.numb-.05,'slide',.6);
// the anesthetic runs out, the numbness does not
const sy=K.syringe(S,{x:952,y:1296,s:.94,z:24,fluid:'#74b6f7'});{const ch=P(G.rrect(-36,-460,72,222,8),{color:'#b3ab98',to:'#c9c1ac',lift:0,thick:0,rim:-1.5,shadow:0}),tk=S.dyn(c=>{c.fillStyle='rgba(20,33,63,.5)';for(let i=0;i<7;i++)c.fillRect(12,-440+i*30,i%2?16:24,5)});sy.add(ch,tk);const q=sy.kids.splice(-2);sy.kids.splice(sy.kids.indexOf(sy.parts.fluid),0,q[0]);sy.kids.push(q[1])}sy.from(tb+.25,{y:'-=760'},.7,'soft');sy.parts.fluid.to(t8.out-.1,{wipe:0},Math.max(.7,t8.an-t8.out+.35),'io');sy.parts.plunger.to(t8.out-.1,{y:'+=206'},Math.max(.7,t8.an-t8.out+.35),'io');
sy.exit(t8.ref-.2,{y:'-=820'},.45,'in');
face.to(t8.an+.3,{numb:1.12},.3,'sine');
// referral slip goes out the same day
const slip=S.group({x:905,y:930,z:26,rot:5});slip.add(P(G.rrect(-132,-170,264,340,12),{color:'cream',to:'#eadfc4',lift:22,thick:5,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-140,-180,280,84);c.fillStyle='#fffdf6';c.font=font(44,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('Referral',0,-118);c.fillStyle='rgba(42,84,160,.3)';[1,.86,.95].forEach((k,i)=>c.fillRect(-104,-66+i*32,208*k,12))}}),P(D.arrow,{x:0,y:92,s:.62,color:'gold',to:'gold2',lift:8,thick:4}));
slip.from(t8.ref-.08,{x:'+=420',rot:30},.5,'soft').to(t8.day+.12,{x:1420,y:'-=60',rot:14},.5,'in');slip.t1=t8.day+.62;S.sfx(t8.ref-.08,'slide',.6);S.sfx(t8.day+.15,'whoosh',.5);
// the series
const tw=t8.one-.18,FX2=800,FY2=792,FS2=.62,DX=286,DY=810;
face.to(tw,{x:FX2,y:FY2,s:FS2},.8,'io');H.puff.to(tw,{a:0},.25);H.g.to(tw,{x:DX,y:DY,s:.6},.8,'io');S.sfx(tw,'whoosh',.5);
H.ring.wave(tw+.45,.35,0,100,null);
const dial=S.group({x:DX,y:DY,z:18}),dr=mkRing({R:148,n:48,init:null,w:11,h:36,slant:0});dial.add(P(G.ellipse(0,0,182,182,110),{color:'#21356a',to:'#131f42',lift:22,thick:7}),P(G.ellipse(0,0,124,124,90),{color:'#30589f',to:'#1c3566',lift:0,thick:0,rim:-1,shadow:0}),dr.node);dial.from(tw+.42,{s:.3,a:0},.5,'soft');
dr.wave(t8.ser-.1,.9,0,48,DULL);dr.wave(t8.wi-.02,1,0,48,GOLD);S.sfx(t8.wi,'tick',.6);
const hand=P(G.rrect(-6,-118,12,118,6),{color:'cream',lift:9,thick:2});dial.add(hand);hand.from(t8.ser-.05,{s:0},.35,'back').to(t8.wi-.02,{rot:360},1,'lin');
const dt=S.text('48 h',{x:0,y:46,size:62,color:'enamel',lift:4});dial.add(dt,P(G.ellipse(0,0,13),{color:'gold',lift:5}));dt.from(t8.h48-.08,{s:.4,a:0},.35,'back');
const ppl=(n,x0,x1,t,s)=>[...Array(n)].map((_,i)=>{const x=lerp(x0,x1,n>1?i/(n-1):0),mk=c=>P(D.person,{x,y:1080,s,color:c,to:mix(c,'navy',.2),z:20,lift:10,thick:4}),a=mk('#8f9db6').from(t+i*.06,{y:'+=60',s:.05,a:0},.4,'back');return{a,x,mk}});
const PS=.4,five=ppl(5,92,460,t8.five-.12,PS),later=ppl(6,592,996,t8.op-.05,PS*.93);S.sfx(t8.five-.1,'pop',.5);
const lit=t8.ful-.05;five.forEach((p,i)=>{const q=p.mk(GOLD);q.k.z=[{t:-1e9,d:0,a:22,b:22,e:E.lin}];q.from(lit+i*.11,{s:PS*.4},.35,'back');S.sfx(lit+i*.11,'tick',.35)});
// the face stands over the later-surgery group, so it stays numb
face.to(t8.h48+.1,{numb:1.24},.25,'out').to(t8.h48+.35,{numb:1.12},.5,'sine');
const big=(s,x,c,t)=>S.text(s,{x,y:1186,size:98,color:c,z:30,lift:8}).from(t,{a:0,y:'+=28'},.35,'out'),sm=(s,x,t,y=1293)=>S.text(s,{x,y,size:37,color:'enamel',weight:600,z:30,lift:5}).from(t,{a:0,y:'+=18'},.35,'out');
const n8=[big('5 of 5',276,'yellow',t8.five+.25),sm('fully recovered',276,t8.ful,1251),sm('surgery within 48 h',276,t8.op-.05),big('0 of 6',794,'steel',t8.h48+.1),sm('fully recovered',794,t8.ful+.1,1251),sm('surgery later',794,t8.op+.25)];

// ================= b9: take-home =================
const b9=B.b9.t0,t9={aim:at('b9','aim'),puff:at('b9','puff.'),get:at('b9','get'),chk:at('b9','check'),land:at('b9','landed,'),fol:at('b9','follow'),heal:at('b9','healing.')},tn=b9-.22,ZX=330,ZY=930;
for(const q of[...n8,face,dial])q.exit(tn-.15,{a:0,y:'+=40'},.17);
S.nodes.filter(n=>n.shape&&n.k.y&&n.k.y[0].b===1080).forEach(n=>n.exit(tn-.15,{a:0},.17));
// close-up in bone: same root, same place as in the badge
const deep=S.group({x:0,y:0,z:-20});{const r=rng(21),holes=[];for(let i=0;i<150;i++)holes.push([r()*1500-200,560+r()*860,16+r()*30,12+r()*22,r()*3,r()]);
 deep.add(S.paper(G.rect(-220,520,1520,960),{color:'#e8ca94',to:'#c9a263',lift:10,thick:0,res:1,paint:c=>{for(const[x,y,a,b,q,k]of holes){c.fillStyle='rgba(120,78,38,.55)';c.beginPath();c.ellipse(x,y,a,b,q,0,7);c.fill();c.fillStyle=k>.5?'#a8743f':'#9a6838';c.beginPath();c.ellipse(x+3,y+4,a*.86,b*.82,q,0,7);c.fill()}}}));
 deep.add(S.dyn((c,t)=>{c.save();c.translate(540,1226);nerve(c,t,{y:0,x0:-760,x1:760,h:50,k:1.2});c.restore()}))}
deep.show(tn);deep.set(tn-.01,{y:900}).to(tn,{y:0},.7,'soft');S.sfx(tn,'whoosh',.6);
const bl=mkLesion({x:ZX+4,y:ZY+APY+44,s:1.1}),rootB=mkRoot({pdl:true});rootB.k.x=[{t:-1e9,d:0,a:ZX,b:ZX,e:E.lin}];rootB.k.y=[{t:-1e9,d:0,a:ZY+APY,b:ZY+APY,e:E.lin}];deep.add(bl,rootB);bl.sway({rot:2,period:4});
// the badge comes back over it, all gold
H.g.set(tn-.02,{x:ZX,y:ZY+900,s:1,rot:0}).to(tn,{y:ZY},.7,'soft');H.sw.set(tn-.02,{rot:0});H.plate.set(tn-.02,{a:1});H.art.set(tn-.02,{a:1});H.ring.node.set(tn-.02,{s:1});H.puff.set(tn-.02,{a:1,s:.86,sx:1,sy:1,rot:0});H.ring.wave(tn-.02,.001,0,100,GOLD);
const ta=t9.aim-.1,da=Math.max(.8,Math.min(1.15,t9.get-t9.aim));
H.ring.wave(ta,da,0,100,null);S.sfx(ta,'tear',.8);H.plate.to(ta+da*.55,{y:1250,rot:-38},.9,'in');H.plate.set(ta+da*.55+.9,{a:0});S.sfx(ta+da*.55,'drop',.6);H.art.set(ta+da*.55+.62,{a:0});
// the pulled thread becomes the measuring line
{const y0=ZY+APY+.86*150,y1=1226-58,mx=ZX+6,U=[...Array(56)].map((_,i)=>i/55),you=at('b9','you'),lp=[mx+2,ZY+APY+58],LR=128;
 const st=S.dyn((c,t)=>{if(t<ta)return;const u=clamp((t-ta)/da),l=E.io(clamp((t-you+.05)/.6)),m=E.io(clamp((t-t9.chk-.12)/Math.max(.4,t9.land-t9.chk-.12)));
  const[qx,qy]=H.ring.pos(Math.min(99,u*100)),a0=[ZX+qx,ZY+qy],far=[lerp(ZX+300,930,E.out(u)),lerp(ZY-330,1050,E.io(u))+Math.sin(t*2)*10],R=LR+4*Math.sin(t*5);
  thread(c,U.map(k=>{const w=Math.sin(Math.PI*k)*(60+70*u)*Math.sin(k*5.2+t*1.6),p0=[lerp(a0[0],far[0],k)+w*.35,lerp(a0[1],far[1],k)+w],q=(90+k*360)*RAD,p1=[lp[0]+R*Math.cos(q),lp[1]+R*Math.sin(q)],p2=[mx,lerp(y0,y1,k<.5?k*2:2-k*2)];return[0,1].map(i=>lerp(lerp(p0[i],p1[i],l),p2[i],m))}),10);
  const e=E.back(clamp((t-t9.land+.05)/.35));if(e>0)for(const y of[y0,y1])thread(c,[[mx-34*e,y],[mx+34*e,y]],10)},{z:46})}
H.puff.to(t9.get-.06,{s:1.04},.2,'out').to(t9.get+.14,{s:.86},.5,'spring');S.sfx(t9.get-.05,'pop',.5);
S.sfx(t9.land-.05,'tick',.8);
const clear=S.tag('clear of the canal',{x:542,y:1106,size:35,color:'gold',z:48}).from(t9.land+.12,{s:.5,a:0},.35,'back');
// recall films
const film=(x,y,rot,r,z)=>{const w=286,h=206,g=S.group({x,y,rot,z});g.add(P(G.rrect(-w/2,-h/2,w,h,20),{color:'pale',to:'#a9bfdf',lift:20,thick:5}),P(G.rrect(-w/2+13,-h/2+13,w-26,h-26,12),{color:'#1a2646',to:'#0f1831',lift:0,thick:0,rim:-1,shadow:0,paint:c=>{if(!r)return;const q=rng(5);c.strokeStyle='rgba(150,178,224,.2)';c.lineWidth=3;for(let i=0;i<110;i++){const X=-140+q()*280,Y=-100+q()*200,A=q()*6.28;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+10*Math.cos(A),Y+10*Math.sin(A),X+22*Math.cos(A+.8),Y+22*Math.sin(A+.8));c.stroke()}
   c.save();c.translate(0,-4);const g0=c.createRadialGradient(2,14,r*.3,2,14,r);g0.addColorStop(0,'rgba(5,8,20,.98)');g0.addColorStop(.8,'rgba(5,8,20,.9)');g0.addColorStop(1,'rgba(5,8,20,0)');c.fillStyle=g0;c.beginPath();c.arc(2,14,r,0,7);c.fill();c.scale(.4,.4);poly(c,rootOut);c.fillStyle='#8da6cf';c.fill();c.lineWidth=7;c.strokeStyle='#0c1328';c.stroke();poly(c,canalPoly(-420,-14));c.fillStyle='#fbfdff';c.fill();c.fillStyle='#fbfdff';for(const[x,y,R]of PF){c.beginPath();c.arc(x*.8,y*.72,R*.74,0,7);c.fill()}c.restore()}}));return g};
const f1=film(880,742,-2.5,76,34),f2=film(880,966,2,52,36),f3=film(880,1190,-1.5,0,38);
f3.add(S.dyn((c,t)=>{c.setLineDash([15,13]);c.lineDashOffset=-t*14;c.lineWidth=5;c.strokeStyle='rgba(244,193,78,.9)';c.beginPath();c.roundRect(-108,-68,216,136,14);c.stroke()}));
f1.from(t9.fol-.12,{x:'+=420',rot:24},.55,'soft');f2.from(t9.fol+.16,{x:'+=420',rot:-20},.55,'soft');f3.from(Math.max(t9.heal,t9.fol+.4),{x:'+=420',rot:18},.55,'soft');S.sfx(t9.fol-.1,'slide',.6);S.sfx(t9.fol+.2,'slide',.5);S.sfx(t9.heal,'slide',.5);
bl.to(t9.heal-.05,{s:.62},1.1,'io');
S.cam.to(b9+.4,{s:1.02},2.5,'sine').to(t9.fol-.2,{s:1},1.2,'sine');
};
