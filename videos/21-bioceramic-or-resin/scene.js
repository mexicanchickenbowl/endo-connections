// Bioceramic sealer or resin sealer?  Hero: a first-prize rosette that cannot find a tooth to pin itself on.
// Colour code all the way through: bioceramic = sky, epoxy resin = yellow, gutta-percha = orange, lesion = red.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const B=S.B,A=(b,w,n)=>S.at(b,w,n)-.1,BIO='sky',RES='yellow',H0=1312;
 S.world('stage',{seed:21,y:930});S.opts.scrim=true;{const n0=S.nodes.length;S.dust({n:14});for(const n of S.nodes.slice(n0)){n.o.z=-50;n.k.z=[{t:-1e9,d:0,a:-50,b:-50,e:E.lin}]}} // specks stay behind the props
 S.headline('b1',{sub:'What the patient studies show'});
 S.headline('b2',{sub:'Healed at 12 months'});
 S.headline('b3',{text:'No clear\nwinner'});S.headline('b4',{text:'The lab\nsplits'});S.headline('b7',{text:'Loose\nvs strict'});S.headline('b9',{text:'Short\nfollow-up'});
 S.headline('b5',{sub:'15 clinical studies pooled'});
 S.headline('b8',{text:'Pain:\na brief edge',sub:'Teeth with pain after treatment'});

 // ------------------------------------------------------------------ helpers
 // damped swing: c swings, k decay
 const damp=(c=2,k=4)=>t=>t>=1?1:1-Math.exp(-k*t)*Math.cos(2*Math.PI*c*t)*(1-t**6);
 const flat={lift:0,thick:0,rim:0,shadow:0};
 const line=(x0,y0,x1,y1,col,w,t0,t1,o={})=>{const n=S.dyn((c,t)=>{const p=E.out(clamp((t-t0)/.35));c.strokeStyle=PAL[col]||col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.lineTo(lerp(x0,x1,p),lerp(y0,y1,p));c.stroke();if(o.dot&&p>=1){c.fillStyle=PAL[col]||col;c.beginPath();c.arc(x1,y1,o.dot,0,7);c.fill();c.strokeStyle=PAL.white;c.lineWidth=2.5;c.stroke()}},{z:o.z??30});n.show(t0);if(t1)n.exit(t1,{a:0},.2);return n};

 // ------------------------------------------------------------------ the two bone blocks (left d=-1, right d=1), drawn round a tooth at 0,0
 const TX={b:235,r:845},TY=931,TS=.92;
 const block=d=>{const m=q=>G.tf(typeof q==='string'?G.svg(q):q,{sx:-d}),g=S.group({x:d<0?TX.b:TX.r,y:TY,s:TS,z:0}),r=rng(d<0?5:11);
  const nb=S.paper(G.tf(G.svg(D.incisor),{x:d*222,y:4}),{color:'enamel',to:mix('enamel','dentin',.42),lift:12,thick:4,paint:c=>{c.fillStyle='rgba(160,120,60,.10)';c.beginPath();c.ellipse(d*222,-290,90,60,0,0,7);c.fill()}});
  // bone slab: crest, straight cut face on the inner side
  const top=[];for(let X=-560;X<=166;X+=12){const u=Math.abs((((X+111)/222%1)+1)%1-.5)*2;top.push([X,X>0?14+X*.05:16-24*Math.pow(1-u,1.6)])}
  const spots=[];for(let i=0;i<300;i++)spots.push([-470+r()*620,44+r()*440,5+r()*12,r()]);
  const bone=S.paper(m([[...top,[172,120],[166,260],[174,400],[168,960],[-560,960]]]),{color:'bone',to:mix('bone','marrow',.4),lift:22,thick:9,res:1,paint:c=>{
   for(const[X,Y,R,k]of spots){c.fillStyle=k>.5?'rgba(176,132,74,.8)':'rgba(196,154,94,.7)';c.beginPath();c.ellipse(-d*X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.33)';c.beginPath();c.ellipse(-d*X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}
   c.strokeStyle='rgba(255,240,205,.75)';c.lineWidth=20;c.lineJoin='round';c.beginPath();top.forEach(([X,Y],i)=>i?c.lineTo(-d*X,Y+5):c.moveTo(-d*X,Y+5));for(const[X,Y]of[[166,120],[160,260],[168,400],[162,960]])c.lineTo(-d*X,Y);c.stroke()}});
  const sock=S.paper([G.offset(G.svg(D.incisor),9)[0].map(([a,b])=>[a,Math.max(b,20)])],{color:'pdl',...flat,rough:.6});
  // lesion round the root tip, behind the root
  const les=S.paper(G.blob(-2,346,66,57,{seed:d<0?3:3,amp:.1}),{color:'red',to:'#7a2a2c',lift:3,thick:0,rim:0,paint:c=>{c.fillStyle='rgba(255,190,170,.25)';c.beginPath();c.ellipse(-22,330,26,16,-.4,0,7);c.fill()}}).sway({rot:3,period:4,phase:d*.1});
  const gt=[],gb=[];for(let X=-560;X<=170;X+=10){const u=Math.abs((((X+111)/222%1)+1)%1-.5)*2;gt.push([X,X>62?-46+(X-62)*.34:-44-66*Math.pow(1-u,2.4)])}for(let X=170;X>=-560;X-=10)gb.push([X,58+7*Math.sin(X/48)-(X>120?(X-120)*.5:0)]);
  const gum=S.paper(m([[...gt,...gb]]),{color:'gum',to:mix('gum','pulp',.25),lift:10,thick:5,res:1});
  g.add(nb,bone,sock,les,gum);g.parts={les,bone,gum};return g};
 const bl=block(-1),br=block(1);

 // ------------------------------------------------------------------ the two filled teeth: identical apart from the sealer
 const CANAL='M-33 -66 L33 -66 C32 20 28 108 21 180 C16 236 11 276 5 303 C1 309 -5 308 -8 300 C-15 270 -22 232 -26 180 C-32 108 -34 20 -33 -66Z';
 const CONE='M-16 -66 L16 -66 C15 20 13 108 9 180 C7 230 4 266 1 288 C-1 293 -4 292 -5 286 C-9 260 -12 226 -14 180 C-16 108 -17 20 -16 -66Z';
 const CORE='M-45 -196 C-26 -182 26 -182 45 -196 C45 -150 40 -104 34 -64 L-34 -64 C-40 -104 -45 -150 -45 -196Z';
 const tooth=(x,col)=>{const g=S.group({x,y:TY,s:TS,z:20}),p={};
  p.outer=S.paper(D.incisor,{color:'enamel',to:mix('enamel','dentin',.25),lift:16,thick:5,paint:c=>{c.fillStyle='#cfa565';c.beginPath();c.moveTo(-200,-30);c.quadraticCurveTo(0,-74,200,-30);c.lineTo(200,420);c.lineTo(-200,420);c.fill()}});
  p.dentin=S.paper(D.incisorDentin,{color:'#f3e2bb',to:'#e2c592',lift:2,thick:0,rim:-1,paint:c=>{c.strokeStyle='rgba(150,104,48,.20)';c.lineWidth=2;for(let y=-230;y<310;y+=15)for(const s of[-1,1]){c.beginPath();c.moveTo(s*30,y+16);c.quadraticCurveTo(s*62,y+4,s*108,y-22);c.stroke()}}});
  p.core=S.paper(CORE,{color:'#dfe7ee',to:'#b9c6d4',lift:2,thick:0,rim:-1});
  p.wall=S.paper(G.offset(G.svg(CANAL),4.5),{color:'#5a3a1e',...flat,rough:.6});
  p.sealer=S.paper(CANAL,{color:col===RES?'#ffc31c':'#86b4f2',to:col===RES?'#f2ac0c':'#6d9fe6',lift:1,thick:0,rim:-.8,edge:'navy'});
  p.gp=S.paper(CONE,{color:'orange',to:'#d06a2c',lift:2,thick:0,rim:.8});
  g.add(p.outer,p.dentin,p.core,p.wall,p.sealer,p.gp);g.parts=p;return g};
 const tb=tooth(TX.b,BIO),tr=tooth(TX.r,RES),pair=[[tb,-1],[tr,1]];
 // the comparator in beats 6 and 7 is "other sealers", so the right-hand lining turns neutral there
 const oth=S.paper(CANAL,{color:'steel',lift:1,thick:0,rim:-.8});tr.add(oth);tr.kids.splice(tr.kids.indexOf(tr.parts.gp),0,tr.kids.pop());

 // ------------------------------------------------------------------ the rosette
 const scal=(r,n,d)=>{const p=[];for(let i=0;i<n*10;i++){const a=i/(n*10)*2*Math.PI,k=Math.abs(Math.sin(a*n/2));p.push([(r-d+d*Math.pow(k,.7))*Math.cos(a),(r-d+d*Math.pow(k,.7))*Math.sin(a)])}return[p]};
 const tail=(d,col)=>S.paper(G.tf(G.svg('M4 30 C12 80 20 130 30 206 L58 184 L84 200 C74 130 62 76 48 22Z'),{sx:d}),{color:col,to:mix(col,'navy',.2),lift:9,thick:3,px:d*22,py:30,paint:c=>{c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=5;c.beginPath();c.moveTo(d*16,40);c.bezierCurveTo(d*24,90,d*32,130,d*42,190);c.stroke()}}).sway({rot:3.2,period:2.7,phase:d*.2});
 const rosette=(x,y,cols,{s=1,dir}={})=>{const g=S.group({x,y,s,z:62}),R=104,o={px:0,py:0,...(dir?{dir}:{})};
  const tails=S.group({px:0,py:0});g.tl=tail(-1,cols[0]);g.tr=tail(1,cols[1]);tails.add(g.tl,g.tr);
  const outer=S.paper(scal(R,20,11),{color:'white',to:'#e7dcc2',lift:15,thick:5,...o,paint:c=>{for(let i=0;i<40;i++){const a=i/40*2*Math.PI;c.fillStyle=i%2?'rgba(120,96,56,.26)':'rgba(255,255,255,.35)';c.beginPath();c.moveTo(0,0);c.lineTo(130*Math.cos(a),130*Math.sin(a));c.lineTo(130*Math.cos(a+.157),130*Math.sin(a+.157));c.fill()}}});
  const mid=S.paper(scal(76,16,7),{color:'blue',to:'navy2',lift:7,thick:4,...o,paint:c=>{for(let i=0;i<32;i+=2){const a=i/32*2*Math.PI;c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.moveTo(0,0);c.lineTo(100*Math.cos(a),100*Math.sin(a));c.lineTo(100*Math.cos(a+.196),100*Math.sin(a+.196));c.fill()}}});
  const disc=S.paper(G.ellipse(0,0,54),{color:'cream',to:'#e6d9b8',lift:6,thick:4,...o,paint:c=>{c.strokeStyle=PAL.navy2;c.lineWidth=3;c.beginPath();c.arc(0,0,45,0,7);c.stroke();c.fillStyle=PAL.navy;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(76,800);c.fillText('1',-2,27)}});
  g.add(tails,outer,mid,disc);g.parts={tails,outer,mid,disc};return g};

 // pendulum: a thread from behind the header, the rosette on its end
 const PX=540,PY=470,pend=S.group({x:PX,y:PY,z:60}),bob=rosette(0,320,[BIO,RES]);bob.o.z=0;delete bob.k.z;
 const thread=S.dyn((c,t)=>{const L=bob.get('y',t)-96*bob.get('s',t),fade=q=>{const g=c.createLinearGradient(0,112,0,168);g.addColorStop(0,q+',0)');g.addColorStop(1,q+(q.includes('5,9')?',.35)':',1)'));return g};c.lineCap='round';c.strokeStyle=fade('rgba(5,9,26');c.lineWidth=5;c.beginPath();c.moveTo(3,90);c.lineTo(4,L);c.stroke();c.strokeStyle=fade('rgba(246,239,221');c.lineWidth=3.4;c.beginPath();c.moveTo(0,90);c.lineTo(0,L);c.stroke();c.strokeStyle=PAL.gold;c.lineWidth=6;c.beginPath();c.arc(0,L+4,9,0,7);c.stroke()});
 pend.add(thread,bob);pend.px=pend.py=0;
 // idle sway that is switched off while the thread is a plumb line; tails lag behind the swing
 const base=Object.getPrototypeOf(pend).get,q0=B.b6.t0-.2,q1=B.b8.t0-.2;
 const rotAt=t=>base.call(pend,'rot',t)+Math.sin(t*2.1)*1.3*(t<q0-1?1:t<q0?q0-t:t<q1?0:clamp(t-q1));
 pend.get=function(p,t){return p==='rot'?rotAt(t):base.call(this,p,t)};
 bob.parts.tails.get=function(p,t){if(p!=='rot')return base.call(this,p,t);const w=(rotAt(t)-rotAt(t-.09))/.09,vx=(base.call(pend,'x',t)-base.call(pend,'x',t-.09))/.09;return clamp(-w*.13+vx*.03,-26,26)-rotAt(t)*.45};
 bob.parts.disc.get=function(p,t){return p==='rot'?-rotAt(t)*.6:base.call(this,p,t)};
 const swing=(t,to,d=.6,e='io')=>pend.to(t,{rot:-to},d,e); // positive = towards the right (resin)

 // ================================================================== b1  the prize lunges for the blue tooth and misses
 const pillB=S.tag('Bioceramic',{x:540,y:1062,color:BIO,size:38,z:36}),pillR=S.tag('Resin',{x:540,y:1166,color:RES,size:38,z:36});
 pillB.from(-.3,{x:'-=80',a:0},.5,'soft');pillR.from(-.2,{x:'+=80',a:0},.5,'soft');
 const lb=line(420,1062,252,1062,'navy',6,.1,B.b2.t0-.15,{dot:9,z:30}),lr=line(610,1166,832,1166,'navy',6,.2,B.b2.t0-.15,{dot:8,z:30});
 pend.set(-2,{rot:-20}).to(-.25,{rot:9},.62,'sine');
 const sw=Math.max(.42,A('b1','switching')+.12);
 swing(sw,-29,.62,'io');S.sfx(sw,'whoosh',.6);
 {const tb1=Math.max(sw+.7,A('b1','bioceramic')+.1);swing(tb1,-21,.24,'out');swing(tb1+.24,-30,.2,'in');S.sfx(tb1+.42,'tap',.6);swing(tb1+.5,-24,.22,'out');swing(tb1+.72,-31,.2,'in');S.sfx(tb1+.9,'tap',.6)} // tries to pin itself on
 const miss=A('b1','may');swing(miss,9,.62,'io');swing(miss+.62,0,2.4,damp(2.1,3.6));S.sfx(miss,'snip',.7);
 // the pin slips: chips flick off
 {const r=rng(3);for(let i=0;i<4;i++){const c=S.paper(i%2?G.rect(-9,-6,18,12):G.poly([[-10,8],[10,7],[1,-10]]),{x:308+r()*20,y:742+r()*24,color:i%2?'cream':'gold',z:66,lift:12,thick:2});c.show(miss+.04).to(miss+.04,{x:'-='+(40+i*34),rot:-260-i*90},.9,'out').to(miss+.04,{y:'-='+(50+i*16)},.32,'out').to(miss+.36,{y:'+=520'},.75,'in');c.t1=miss+1.1}}
 for(const g of[bl,br])g.parts.les.to(A('b1','heal'),{s:1.24},.22,'out').to(A('b1','heal')+.22,{s:1},.5,'sine').to(A('b1','teeth')+.1,{s:1.18},.2,'out').to(A('b1','teeth')+.3,{s:1},.5,'sine');
 S.sfx(A('b1','heal'),'pop',.5);
 S.cam.to(.2,{s:1.05,y:8},3.2,'sine');

 // ================================================================== b2  only the ring of sealer differs, then the podium
 const t2=B.b2.t0;S.cam.to(t2-.1,{s:1,y:0},.9);
 bl.exit(t2-.05,{x:'-=620',rot:-5},.75,'in');br.exit(t2+.03,{x:'+=620',rot:5},.75,'in');S.sfx(t2,'slide',.6);
 const lens=(x,x0,col,t)=>{const g=S.group({x,y:1024,z:44}),rim=S.paper(G.ellipse(0,0,212),{color:'cream',to:'#d9c797',lift:28,thick:7});
  const ro=G.blob(0,0,190,190,{seed:6,amp:.03}),den=S.paper(ro,{color:'#f0d9a6',to:'#d9b374',lift:0,thick:0,rim:-1,paint:c=>{c.strokeStyle='rgba(140,96,44,.30)';c.lineWidth=2.4;for(let i=0;i<72;i++){const a=i/72*2*Math.PI;c.beginPath();c.moveTo(100*Math.cos(a),100*Math.sin(a));c.quadraticCurveTo(140*Math.cos(a+.05),140*Math.sin(a+.05),182*Math.cos(a),182*Math.sin(a));c.stroke()}c.strokeStyle='#c19552';c.lineWidth=20;c.beginPath();c.arc(0,0,190,0,7);c.stroke()}});
  const hole=S.paper(G.ellipse(0,0,103),{color:'#3a2118',...flat}),pts=[...Array(41)].map((_,i)=>{const a=-Math.PI/2+i/40*2*Math.PI*1.02;return[78*Math.cos(a),78*Math.sin(a)]});
  const ring=S.paper(G.add(G.ellipse(0,0,101),G.ellipse(0,0,54)),{color:col,to:mix(col,'navy',.12),lift:2,thick:0,rim:1,along:pts,alongW:66});
  const gp=S.paper(G.ellipse(0,0,57),{color:'orange',to:'#d06a2c',lift:5,thick:2,paint:c=>{c.fillStyle='rgba(255,235,200,.3)';c.beginPath();c.ellipse(-18,-20,20,12,-.7,0,7);c.fill()}});
  g.add(rim,den,hole,ring,gp);g.parts={ring,rim};ring.set(-1,{reveal:0});
  g.from(t,{s:0,x:x0,y:1010},.6,'back');return g};
 const tl=A('b2','randomized'),ts=A('b2','changed'),l1=lens(270,TX.b,BIO,tl),l2=lens(810,TX.r,RES,tl+.12);
 S.sfx(tl,'pop',.6);
 pend.to(t2,{rot:0},.8);bob.to(t2,{y:236,s:.8},.8);bob.to(A('b2','with'),{y:252,s:.88},.8);
 for(const l of[l1,l2])l.parts.ring.to(ts+.1,{reveal:1},Math.max(.7,A('b2','sealer')-ts+.15),'io');S.sfx(ts+.1,'slide',.5);
 for(const l of[l1,l2])l.to(A('b2','sealer')+.12,{s:1.06},.18,'out').to(A('b2','sealer')+.3,{s:1},.4,'sine');
 pillB.to(tl,{x:270,y:1272},.6,'soft');pillR.to(tl+.1,{x:810,y:1272},.6,'soft');
 // podium
 const BX={b:262,r:818},h={b:348,r:364},PS=.45,foot=332*PS-3,tw=A('b2','with'),t87=A('b2','87%'),t91=A('b2','91%');
 l1.exit(tw-.05,{s:0,y:1160},.38,'in');l2.exit(tw,{s:0,y:1160},.38,'in');pillB.exit(tw,{y:'+=140',a:0},.35);pillR.exit(tw+.05,{y:'+=140',a:0},.35);
 tb.to(tw,{x:BX.b,y:H0-foot,s:PS},.7,'io');tr.to(tw+.08,{x:BX.r,y:H0-foot,s:PS},.7,'io');
 const st=(k,c)=>K.stat(S,{x:BX[k],y:H0,w:284,h:h[k],color:c,z:12});
 const txt=(k,l,v,sub,t)=>{const g=S.group({x:BX[k],y:H0-h[k],z:13,px:0,py:104}),o={color:'night',lift:1,thick:0,sh:.2,rim:0},a=measure(v,116,700,-3.2),b=measure('%',66,700);g.add(S.text(l,{y:42,size:38,weight:600,ls:0,...o}),S.text(v,{x:-(b+4)/2,y:112,size:116,...o}),S.text('%',{x:(a+4)/2,y:128,size:66,...o}),S.text(sub,{y:196,size:34,weight:600,ls:0,...o,color:'#2b3a55'}));g.from(t,{s:.5,a:0},.4,'back');return g};
 const ub=A('b2','bioceramic'),ur=A('b2','resin'),db=Math.max(.7,t87-ub+.15),dr=Math.max(.7,t91-ur+.15);
 const sB=st('b',BIO).from(ub,{wipe:0},db,'io'),sR=st('r',RES).from(ur,{wipe:0},dr,'io'),xB=txt('b','Bioceramic','87','41 of 47 teeth',t87),xR=txt('r','Resin','91','40 of 44 teeth',t91);
 tb.to(ub,{y:H0-h.b-foot},db,'io');tr.to(ur,{y:H0-h.r-foot},dr,'io');S.sfx(ub,'slide',.6);S.sfx(ur,'slide',.6);S.sfx(t87,'pop',.6);S.sfx(t91,'pop',.6);
 swing(t87,-7,.6);swing(t91,7,.7);

 // ================================================================== b3  the 4-point step, a roll of the die, nobody wins
 const tg=A('b3','gap'),tc=A('b3','chance'),tn=A('b3','neither');
 S.cam.to(B.b3.t0-.1,{s:1.11,y:28},1.1);
 const gx0=BX.b+142,gx1=BX.r-142,yb=H0-h.b,yr=H0-h.r;
 const step=S.dyn((c,t)=>{const p=E.out(clamp((t-tg)/.45));c.fillStyle='rgba(246,239,221,.95)';c.fillRect(gx0+2,yr,(gx1-gx0-4)*p,yb-yr);c.strokeStyle=PAL.night;c.globalAlpha*=.55;c.lineWidth=2;for(let x=gx0+14;x<gx0+(gx1-gx0)*p-8;x+=17){c.beginPath();c.moveTo(x-6,yb-1);c.lineTo(x+7,yr+1);c.stroke()}},{z:14});step.show(tg);S.sfx(tg,'slide',.5);
 const pts4=S.tag('4 points',{x:540,y:1018,color:'cream',size:38,z:70}).from(tg+.15,{s:.4,a:0},.4,'back');
 // die rolls out from behind the left block
 const die=S.group({x:540,y:1216,z:8}),F5=[[-30,-30],[30,-30],[0,0],[-30,30],[30,30]];die.add(S.paper(G.rrect(-62,-62,124,124,24),{color:'white',to:'#dccfb0',lift:18,thick:7,paint:c=>{c.fillStyle=PAL.navy2;for(const[x,y]of F5){c.beginPath();c.arc(x*1.05,y*1.05,12.5,0,7);c.fill()}}}));
 die.from(tc-.12,{x:210,rot:-352},.95,'out').to(tc+.83,{rot:7},.3,'back');S.sfx(tc,'tap',.6);S.sfx(tc+.35,'tap',.4);
 swing(tg,13,.45);swing(tg+.45,-13,.6);swing(tg+1.05,8,.55);swing(tn,0,1.1,damp(1,3.4));
 pts4.exit(tn-.05,{sy:0},.16,'in');
 const ns=S.tag('Not significant',{x:540,y:1018,color:'cream',size:36,z:70}).from(tn+.1,{sy:0},.3,'back');S.sfx(tn+.1,'flip',.6);

 // ================================================================== b4  the lab splits: cells like one, water spares the other
 const t4=B.b4.t0;S.cam.to(t4-.25,{s:1,y:0},.8);
 step.exit(t4-.25,{a:0},.2);ns.exit(t4-.2,{sy:0},.2,'in');die.exit(t4-.2,{y:'+=260'},.4,'in');
 for(const[q,n,d]of[[sB,tb,-1],[sR,tr,1]]){q.to(t4-.15,{wipe:0},.5,'in');q.t1=t4+.36;(d<0?xB:xR).exit(t4-.24,{a:0,s:.8},.16,'in');n.to(t4-.15,{y:H0-foot},.5,'in').to(t4+.3,{x:d<0?-160:1240,rot:d*14},.5,'in').set(t4+1,{rot:0})}
 bob.to(t4,{y:262,s:.86},.8);
 const DY=995,dish=(x,col,seed,t)=>{const g=S.group({x,y:DY,z:6,px:0,py:0}),r=rng(seed);
  const glass=S.paper(G.ellipse(0,0,222),{color:'#dfeaf6',to:'#9fb9d8',lift:26,thick:9}),med=S.paper(G.ellipse(0,0,202),{color:'#3a6db4',to:'#1e3b70',...flat,rim:-1,paint:c=>{c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=5;for(const R of[118,156,188]){c.beginPath();c.arc(0,0,R,0,7);c.stroke()}}});
  g.add(glass,med);g.from(t,{y:'+=640',rot:x<540?-50:50},.75,'soft');g.r=r;g.parts={med};return g};
 const tlab=A('b4','lab'),d1=dish(284,BIO,4,Math.min(tlab,t4+.35)),d2=dish(796,RES,9,Math.min(tlab,t4+.35)+.1);S.sfx(tlab,'slide',.6);
 // set sealer: the blue one frays in water, the gold one hardly changes
 const rag=G.blob(4,2,76,72,{seed:12,amp:.24,lobes:9}),smB=S.morph(G.ellipse(0,0,92),rag,{color:BIO,to:mix(BIO,'navy',.18),lift:10,thick:6,steps:18}),smR=S.morph(G.ellipse(0,0,92),G.blob(0,0,90,90,{seed:5,amp:.03}),{color:RES,to:mix(RES,'navy',.14),lift:10,thick:6,steps:6});
 d1.add(smB);d2.add(smR);
 // cells: flat, spread, with a nucleus
 const cell=(g,a,R,s,t,seed)=>{const x=R*Math.cos(a),y=R*Math.sin(a),c=S.group({x,y,s,rot:a*57+90,px:0,py:0});c.add(S.paper(G.smooth([[-46,4],[-20,-17],[4,-22],[24,-14],[50,-6],[22,14],[2,21],[-20,14]].map(([u,v],i)=>[u*(1+.12*Math.sin(seed+i)),v*(1+.2*Math.cos(seed*2+i))])),{color:'#ffe9d8',to:'#efc3ae',lift:6,thick:2,rough:.6,paint:q=>{q.fillStyle='#b8566a';q.beginPath();q.ellipse(2,0,11,8,0,0,7);q.fill();q.fillStyle='rgba(255,255,255,.4)';q.beginPath();q.arc(-1,-2,3,0,7);q.fill()}}));c.sway({rot:4,x:2,y:2,period:3+seed%3,phase:seed*.23});g.add(c);c.from(t,{x:x*1.12+Math.cos(a+1)*120,y:y*1.12+Math.sin(a+1)*120,s:0,rot:a*57-60},.75,'soft');return c};
 const tbio=A('b4','biologically'),tbet=A('b4','bioceramic'),tbut=A('b4','but'),tdis=A('b4','dissolves'),cells=[];
 for(let i=0;i<11;i++)cells.push(cell(d1,i/11*6.283+.2,128+(i%2)*28,.95,tbet+.15+i*.085,i+1));
 for(let i=0;i<3;i++)cells.push(cell(d2,i/3*6.283+.9,150+(i%2)*14,.8,tbet+.5+i*.2,i+20));
 S.sfx(tbet+.2,'pop',.4);
 swing(tbet,-17,.7);swing(tbet+.7,-14,.8,'sine');
 const tgB=S.tag('Kinder to cells',{x:252,y:1272,color:BIO,size:38,z:40}).from(tbio,{s:.4,a:0},.4,'back'),tgR=S.tag('Dissolves less',{x:828,y:1272,color:RES,size:38,z:40}).from(tdis,{s:.4,a:0},.4,'back');S.sfx(tbio,'pop',.5);S.sfx(tdis,'pop',.5);
 cells.forEach((c,i)=>c.exit(tbut-.1+(i%4)*.05,{s:0},.3,'in'));
 // water: bright ripples, then flakes
 const rip=(g,t)=>{const n=S.dyn((c,u)=>{for(let k=0;k<3;k++){const p=((u-t)*.55+k/3)%1;c.strokeStyle=`rgba(207,223,245,${.5*(1-p)*clamp((u-t)/.3)})`;c.lineWidth=6;c.beginPath();c.arc(0,0,90+p*106,0,7);c.stroke()}});n.show(t);g.add(n)};rip(d1,tbut+.05);rip(d2,tbut+.05);S.sfx(tbut,'drop',.6);
 smB.to(tbut+.2,{m:1},1.6,'io');smR.to(tbut+.2,{m:1},1.6,'io');
 const flakes=(g,n,col,r,t)=>{for(let i=0;i<n;i++){const a=i/n*6.283+r(),R=120+r()*62,f=S.paper(G.blob(0,0,9+r()*8,7+r()*5,{seed:i+3,amp:.35}),{x:74*Math.cos(a),y:74*Math.sin(a),color:col,lift:6,thick:2,rough:.4});g.add(f);f.show(t+i*.09).to(t+i*.09,{x:R*Math.cos(a+.35),y:R*Math.sin(a+.35),rot:200*(r()-.5)},1.9,'out').sway({x:4,y:4,rot:14,period:3,phase:r()})}};flakes(d1,14,BIO,rng(8),tbut+.2);flakes(d2,2,RES,rng(2),tbut+.5);
 swing(tbut+.1,17,.8);swing(tbut+.9,14,.8,'sine');
 const lab=S.tag('Lab only',{x:540,y:1272,color:'cream',size:36,z:42}).from(t4+.35,{y:'+=120',a:0},.5,'back');

 // ================================================================== b5  in patients: teeth in bone again, 15 studies stack up, no lean
 const t5=B.b5.t0,tpt=A('b5','patients');
 for(const[g,d]of[[d1,-1],[d2,1]])g.exit(t5-.15,{y:'-=700',rot:d*30,a:0},.55,'in');for(const q of[tgB,tgR,lab])q.exit(t5-.2,{y:'+=140',a:0},.3);S.sfx(t5-.1,'whoosh',.5);
 const blocksIn=(t,o={})=>[[-1,tb,TX.b],[1,tr,TX.r]].map(([d,n,x])=>{const g=block(d);g.from(t+(d>0?.08:0),{x:'+='+(d*560),rot:d*4},.8,'soft');n.set(t-.01,{x:x+d*560,y:TY,s:TS,rot:0}).to(t+(d>0?.08:0),{x},.8,'soft');return g});
 const in5=Math.max(t5-.05,tpt-.45),bk5=blocksIn(in5);S.sfx(in5,'slide',.6);
 bob.to(t5,{y:282,s:.92},.9);swing(t5,-9,.6);swing(t5+.6,7,.7);
 const tm=A('b5','meta-analysis'),tv=A('b5','comparing'),pile=[];{const r=rng(31),n=15,span=Math.max(1.3,tv+.35-(tm-.35));for(let i=0;i<n;i++){const y=1316-i*21.5,d=i%2?1:-1,w=112+r()*8,off=(r()-.5)*16;
   const q=S.paper([[[-w,10],[-w+20,-11],[w,-11],[w-20,10]]],{x:540+off,y,rot:(r()-.5)*2.4,color:i%3===1?'#efe4c8':'cream',to:'#d8c8a0',lift:6,thick:6,edge:i%3===1?'#b39d6c':'#c4b081',rough:.6,z:24,order:24+i*.01,px:0,py:0,paint:c=>{c.fillStyle='rgba(42,84,160,.34)';c.fillRect(-w+34,-6,w*1.1,4);c.fillRect(-w+28,1,w*1.45,4)}});
   const t=tm-.35+i/n*span;q.from(t,{x:540+d*760,y:y-330-r()*120,rot:d*70},.55,'out');if(i%3===0)S.sfx(t+.45,'tap',.3);pile.push(q)}}
 const badge=S.group({x:540,y:1200,z:34});badge.add(S.paper(G.ellipse(0,0,74),{color:'navy',to:'navy2',lift:16,thick:5,paint:c=>{c.strokeStyle=PAL.gold;c.lineWidth=5;c.beginPath();c.arc(0,0,63,0,7);c.stroke();c.fillStyle=PAL.enamel;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(92,700);c.fillText('15',-2,33)}}));badge.from(tv+.35,{s:0,rot:-40},.45,'back');S.sfx(tv+.35,'pop',.5);
 const tno=A('b5','no');swing(tv,-11,.7);swing(tno-.25,0,1.8,damp(1.5,3.4));
 for(const g of bk5)g.parts.les.to(tno+.1,{s:.42},Math.max(1.1,A('b5','success')-tno),'io');
 S.cam.to(t5+.6,{s:1.05,y:12},2.6,'sine');

 // ================================================================== b6-b7  the thread becomes the line of no difference
 const t6=B.b6.t0,t7=B.b7.t0,NX=575,ox=or=>NX+450*Math.log(or); // log scale, published intervals
 S.cam.to(t6-.2,{s:1,y:0},.9);
 bk5.forEach((g,i)=>g.exit(t6-.12,{y:'+=720'},.6,'in'));badge.exit(t6-.15,{s:0},.25,'in');pile.forEach((q,i)=>q.exit(t6-.12+(14-i)*.02,{x:(i%2?1:-1)*800+540,rot:(i%2?1:-1)*50},.45,'in'));S.sfx(t6-.1,'whoosh',.5);
 const SS=.35,sy=H0-332*SS;tb.to(t6-.1,{x:86,y:sy,s:SS},.8,'io');tr.to(t6-.05,{x:994,y:sy,s:SS},.8,'io');oth.show(t6+.1);
 pend.to(t6-.1,{x:NX,rot:0},.9,'soft');bob.to(t6-.1,{y:1176-PY,s:.66},1,'back');S.sfx(t6+.4,'thud',.5);
 const tagB=S.tag('Bioceramic',{x:262,y:1262,color:BIO,size:36,z:22}).from(t6+.5,{s:.4,a:0},.4,'back'),tagO=S.tag('Other sealers',{x:808,y:1262,color:'steel',size:36,z:22}).from(t6+.65,{s:.4,a:0},.4,'back');
 const row=(y,lo,or,hi,col)=>{const g=S.group({x:0,y,z:38}),x0=ox(lo),x1=ox(hi),xm=ox(or);
  g.bar=S.paper([[[x0,-33],[x1,-33],[x1,33],[x0,33]]],{color:col,to:mix(col,'navy',.14),lift:13,thick:6,rough:.35,dir:'right'});
  g.dia=S.paper(G.poly([[xm,-52],[xm+33,0],[xm,52],[xm-33,0]]),{color:'navy',to:'navy2',lift:10,thick:4,rough:.4});
  g.num=S.text(or.toFixed(2),{x:842,y:-22,size:136,color:'enamel'});g.cap=S.text('Odds ratio, failure',{x:842,y:-112,size:36,weight:600,color:'enamel',ls:0});g.ci=S.text(`95% CI ${lo.toFixed(2)} to ${hi.toFixed(2)}`,{x:842,y:66,size:36,weight:600,color:'enamel',ls:0});
  g.add(g.bar,g.dia,g.cap,g.num,g.ci);return g};
 const tf=A('b6','fewer'),r1=row(850,.5,.7,.99,BIO);
 r1.bar.from(tf-.55,{wipe:0},.75,'out');r1.dia.from(tf-.1,{s:0,rot:-90},.45,'back');r1.num.from(tf,{a:0,y:'+=40'},.45,'soft');r1.cap.from(tf+.1,{a:0},.35);r1.ci.from(tf+.35,{a:0,y:'+=16'},.4,'soft');S.sfx(tf-.5,'slide',.7);S.sfx(tf,'tap',.5);
 // faint row guide so the scale is there before the strip lands
 const guide=S.dyn((c,t)=>{const p=E.out(clamp((t-(t6+.45))/.6));c.strokeStyle='rgba(244,236,220,.35)';c.lineWidth=3;c.setLineDash([4,14]);c.lineCap='round';c.beginPath();c.moveTo(NX-12,0);c.lineTo(lerp(NX,262,p),0);c.moveTo(NX+12,0);c.lineTo(lerp(NX,664,p),0);c.stroke();c.setLineDash([])},{x:0,y:850,z:20});guide.show(t6+.45);
 const nod=S.tag('No difference',{x:NX,y:676,color:'cream',size:36,z:64}).from(A('b6','disagrees')-.2,{a:0,y:'-=60'},.5,'back');
 const arr=S.paper('M548 -44 L330 -44 L330 -74 L238 0 L330 74 L330 44 L548 44Z',{x:0,y:1034,color:BIO,to:mix(BIO,'navy',.14),lift:13,thick:5,z:30,dir:'left',px:393,py:0,paint:c=>{c.fillStyle=PAL.night;c.font=font(35,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('Fewer failures',424,12)}}).from(tf+.25,{wipe:0},.5,'out');arr.sway({x:7,period:1.6});S.sfx(tf+.25,'slide',.4);
 bob.to(A('b6','bioceramic'),{rot:9},.7,'back');
 {const q=A('b6','bioceramic'),u=A('b6','other');tagB.to(q,{s:1.14},.16,'out').to(q+.16,{s:1},.4,'spring');tagO.to(u,{s:1.14},.16,'out').to(u+.16,{s:1},.4,'spring');tb.to(q,{y:'-=26'},.16,'out').to(q+.16,{y:sy},.3,'bounce');tr.to(u,{y:'-=26'},.16,'out').to(u+.16,{y:sy},.3,'bounce');S.sfx(u,'tap',.4)}

 // b7: what counts as success
 const y1=748,y2=1012,S7=.235;for(const n of[tb,tr])n.to(t7-.1,{s:S7,y:H0-4-332*S7},.6,'io');tb.to(t7-.1,{x:78},.6);tr.to(t7-.1,{x:1002},.6);arr.exit(t7-.2,{x:'-=560'},.4,'in');
 r1.to(t7-.1,{y:y1},.7,'io');guide.to(t7-.1,{y:y1},.7,'io');nod.exit(t7-.2,{a:0,y:'-=50'},.3);
 const chip=(y,t,label,big)=>{const g=S.group({x:140,y,z:44,s:.93}),R=92,res=2;
  const bone=S.paper(G.ellipse(0,0,R),{res,color:'bone',to:mix('bone','marrow',.4),lift:18,thick:7,paint:c=>{const r=rng(12);for(let i=0;i<46;i++){c.fillStyle=r()>.5?'rgba(176,132,74,.75)':'rgba(130,90,46,.4)';c.beginPath();c.ellipse((r()-.5)*180,(r()-.5)*180,3+r()*6,3+r()*5,r()*3,0,7);c.fill()}}});
  const les=S.paper(G.blob(0,22,60,54,{seed:3,amp:.09}),{res,color:'red',to:'#8f2f31',lift:2,thick:0,rim:0,px:0,py:4});
  // root tip comes down from the top edge of the chip
  const root=S.paper('M-39 -83 C-34 -40 -22 -6 -5 8 C-1 11 3 11 6 8 C22 -6 34 -40 39 -83 C16 -95 -16 -95 -39 -83Z',{res,color:'#e2be80',to:'#cfa565',lift:4,thick:1,rough:.6}),gp=S.paper('M-10 -90 C-9 -50 -5 -20 0 -8 C5 -20 9 -50 10 -90Z',{res,color:'orange',...flat,rough:.4});
  const ring=S.paper(G.add(G.ellipse(0,0,R+13),G.ellipse(0,0,R-3)),{res,color:'gold',to:'gold2',lift:12,thick:5,along:[...Array(37)].map((_,i)=>{const a=-Math.PI/2+i/36*6.41;return[(R+5)*Math.cos(a),(R+5)*Math.sin(a)]}),alongW:34});ring.set(-1,{reveal:0});
  const ok=S.group({x:78,y:-62,px:0,py:0});ok.add(S.paper(G.ellipse(0,0,32),{color:'green',to:mix('green','navy',.18),lift:10,thick:4}),S.paper(G.tf(G.svg(D.check),{s:.16,y:1}),{color:'white',lift:3,thick:1}));
  const tag=S.tag(label,{x:0,y:104,color:'cream',size:36,res:2});g.add(bone,les,root,gp,ring,ok,tag);g.parts={les,ring,ok};if(big)g.set(-2,{x:308,y:968,s:1.72}).from(t,{y:'-=460',rot:-40,a:0},.6,'back');else g.from(t,{x:'-=330',rot:-60},.6,'back');return g};
 const tlo=A('b7','loose'),tsh=A('b7','shrinking'),tsu=A('b7','success'),tst=A('b7','strictly'),tdi=A('b7','difference');
 const c1=chip(y1-14,tlo-.15,'Loose',1);S.sfx(tlo+.1,'thud',.5);
 c1.parts.les.to(tsh-.45,{s:1.08},.3,'sine').to(tsh-.1,{s:.54},1,'io');c1.parts.ring.to(tsu-.25,{reveal:1},.4,'io');c1.parts.ok.from(tsu+.1,{s:0,rot:-60},.35,'back');S.sfx(tsu+.1,'pop',.7);
 r1.bar.to(tsu,{lift:22},.2).to(tsu+.2,{lift:13},.4);
 const tj=A('b7','judged'),c2=chip(y2-14,tj+.05,'Strict');c1.to(tj-.25,{x:140,y:y1-14,s:.93},.65,'io');S.sfx(tj-.2,'whoosh',.4);S.sfx(tj+.3,'thud',.5);
 const g2=S.dyn((c,t)=>{const p=E.out(clamp((t-tj)/.5));c.strokeStyle='rgba(244,236,220,.35)';c.lineWidth=3;c.setLineDash([4,14]);c.lineCap='round';c.beginPath();c.moveTo(NX-12,0);c.lineTo(lerp(NX,262,p),0);c.moveTo(NX+12,0);c.lineTo(lerp(NX,664,p),0);c.stroke();c.setLineDash([])},{x:0,y:y2,z:20});g2.show(tj);
 c2.parts.les.to(tst,{s:0},.75,'io');c2.parts.ring.to(tst+.62,{reveal:1},.35,'io');c2.parts.ok.from(tst+.9,{s:0,rot:-60},.35,'back');S.sfx(tst+.9,'pop',.6);
 const r2=row(y2,.67,.89,1.19,'steel');r2.bar.from(tdi-.15,{wipe:0},.75,'out');r2.dia.from(tdi+.25,{s:0,rot:-90},.4,'back');r2.num.from(tdi+.2,{a:0,y:'+=40'},.45,'soft');r2.cap.from(tdi+.3,{a:0},.35);r2.ci.from(tdi+.5,{a:0,y:'+=16'},.4,'soft');S.sfx(tdi-.1,'slide',.7);
 bob.to(tdi,{rot:0},.8,'spring');

 // ================================================================== b8  pain: level, a brief edge, level
 const t8=B.b8.t0,FX={b:262,r:818},FS=.4,FY=H0-332*FS,FB=FY-316*FS+10; // one flame baseline: the crown edge
 for(const[n,d]of[[r1,1],[r2,1]])n.exit(t8-.15,{x:'+=1000'},.45,'in');for(const n of[c1,c2])n.exit(t8-.15,{x:'-=420'},.4,'in');for(const n of[guide,g2])n.exit(t8-.2,{a:0},.2);for(const n of[tagB,tagO])n.exit(t8-.15,{y:'+=130',a:0},.3);S.sfx(t8-.1,'whoosh',.5);
 tb.to(t8-.1,{x:FX.b,y:FY,s:FS},.7,'soft');tr.to(t8-.05,{x:FX.r,y:FY,s:FS},.7,'soft');oth.t1=t8+.1;
 pend.to(t8-.1,{x:PX},.8);bob.to(t8-.1,{y:272,s:.84},.9,'soft');
 const FL=G.tf(G.svg(D.flame),{y:-180}),hot=(k,d)=>{const col=k==='b'?BIO:RES,x=FX[k],g=S.group({x,y:FB,z:16,px:0,py:0});
  const mk=(s,c,to,o={})=>S.paper(G.tf(FL,{sx:s*1.3,sy:s}),{color:c,to,lift:12,thick:4,px:0,py:0,...o});
  g.add(S.glow({x:0,y:-170,r:300,color:k==='b'?'blue2':'orange',a:.55}),mk(1,k==='b'?'blue2':'orange',k==='b'?'blue':'#c95f26').sway({rot:2.2,period:1.1,phase:d}),mk(.78,k==='b'?BIO:RES,k==='b'?'blue2':'orange',{lift:5,thick:2}).sway({rot:2.6,period:.9,phase:d+.3}),mk(.56,'white',k==='b'?'#dbe8fb':'#ffe9b0',{lift:3,thick:1}).sway({rot:3,period:.8,phase:d+.6}));return g};
 const fb=hot('b',.1),fr=hot('r',.45),px=v=>v*8/360; // 8 px per percentage point, flame drawn 360 px tall
 const tsi=A('b8','similar'),t1d=A('b8','first'),tfa=A('b8','faded'),lev=.66;
 for(const f of[fb,fr]){f.set(-1,{s:lev});f.from(t8+.15,{s:0},.6,'back');f.to(tsi,{s:lev*1.08},.2,'out').to(tsi+.2,{s:lev},.4,'sine')}S.sfx(t8+.15,'pop',.5);
 const same=S.tag('Similar',{x:540,y:1010,color:'cream',size:42,z:40}).from(tsi-.05,{s:.4,a:0},.4,'back');same.exit(A('b8','one')-.1,{a:0,s:.7},.25,'in');
 const cal=K.calendar(S,{x:540,y:1120,s:.62,z:30,label:'1',sub:'Day'});cal.px=cal.py=0;const tca=Math.min(A('b8','favored'),t1d-.55);cal.from(tca,{y:'-=620',rot:-14},.65,'soft');S.sfx(tca+.4,'thud',.5);
 fb.to(t1d-.35,{s:px(38)},.7,'back');fr.to(t1d-.35,{s:px(47)},.7,'back');S.sfx(t1d-.3,'whoosh',.4);
 const pct=(k,v,t)=>{const g=S.group({x:FX[k],y:FB-px(v)*360*.27,z:58});const a=measure(String(v),92,700,-2.6),b=measure('%',54,700);g.add(S.text(String(v),{size:92,x:-(b+3)/2,y:0,color:'night',lift:2,thick:0,sh:.2}),S.text('%',{size:54,x:(a+3)/2,y:13,color:'night',lift:2,thick:0,sh:.2}));g.from(t,{s:.3,a:0},.4,'back');g.exit(tfa-.35,{a:0,s:.6},.25,'in');return g};pct('b',38,t1d);pct('r',47,t1d+.1);
 swing(tca,0,.4);swing(t1d-.2,-12,.6);swing(t1d+.4,-9,.8,'sine');
 const d2t=A('b8','then');cal.page(d2t,'2','Day',.45);
 fb.to(tfa-.25,{s:.3},.8,'io');fr.to(tfa-.25,{s:.3},.8,'io');swing(tfa-.2,0,1.6,damp(1.2,3.6));

 // ================================================================== b9  the paper road of years: two are lit, the rest is dark
 const t9=B.b9.t0,RT=1010,RB=1296,PW=204,X9=i=>30+i*PW,zig=26;
 for(const f of[fb,fr])f.exit(t9-.15,{s:0},.3,'in');cal.exit(t9-.3,{x:X9(0)+PW/2,y:1150,s:.5},.36,'io');S.sfx(t9,'flip',.6);
 const panelAt=(i,t,dark)=>{const u=i%2,yl=u?zig:0,yr2=u?0:zig,x=X9(i),n=S.paper([[[x,RT+yl],[x+PW,RT+yr2],[x+PW,RB+yr2],[x,RB+yl]]],{color:dark?(u?'#16213d':'#1d2c50'):(u?'#e3d5b0':'cream'),to:dark?(u?'#121a30':'#18244a'):(u?'#d3c294':'#eadfc2'),lift:20,thick:8,z:-20,px:x,py:RT,rough:.6,paint:c=>{const mx=x+PW/2;c.save();c.transform(1,(yr2-yl)/PW,0,1,0,yl-(yr2-yl)/PW*x);c.textAlign='center';c.textBaseline='alphabetic';if(!dark){c.fillStyle=PAL.blue;c.fillRect(x-20,RT,PW+40,54);c.fillStyle=PAL.white;c.font=font(36,700);c.fillText('Year',mx,RT+40);c.fillStyle=PAL.navy;c.font=font(178,700);c.fillText(String(i+1),mx,RT+228)}else{c.fillStyle='rgba(143,179,230,.16)';c.fillRect(x-20,RT,PW+40,54)}c.restore()}});
  n.from(t,{sx:0},.42,'soft');return n};
 const tfo=A('b9','follow-up'),tsp=A('b9','stops'),tyr=A('b9','two'),tla=A('b9','later'),tdf=A('b9','differences'),tco=A('b9','could'),tap=A('b9','appear');
 panelAt(0,t9);panelAt(1,tfo);S.sfx(tfo,'flip',.5);
 const dk=[panelAt(2,tla-.1,1),panelAt(3,tla+.22,1),panelAt(4,tla+.5,1)];S.sfx(tla-.1,'flip',.5);S.sfx(tla+.22,'flip',.4);S.sfx(tla+.5,'flip',.35);
 // the two teeth walk the road and stop at the end of year 2
 const WS=.45,wy=RT+18-332*WS;tb.to(t9-.05,{x:X9(0)+52,y:wy,s:WS},.7,'soft');tr.to(t9,{x:X9(0)+154,y:wy,s:WS},.7,'soft');
 for(const[n,x,k]of[[tr,X9(1)+150,0],[tb,X9(1)+48,.13]]){const t=tfo+.3+k,d=Math.max(.35,(tsp-tfo-.1)/2);n.to(t,{x:'+='+PW/2},d,'sine').to(t,{y:'-=46'},d/2,'out').to(t+d/2,{y:wy},d/2,'in').to(t+d,{x},d,'sine').to(t+d,{y:'-=46'},d/2,'out').to(t+d*1.5,{y:wy},d/2,'in').to(t+d*2,{rot:7},.14,'out').to(t+d*2+.14,{rot:0},.7,'spring')}
 S.sfx(tsp+.1,'thud',.6);
 // the stop: a gold post at the far edge of year 2
 const stop=S.paper(G.rrect(-9,-330,18,346,8),{x:X9(2)+3,y:RT+30,color:'gold',to:'gold2',lift:14,thick:5,z:26,px:0,py:0}).from(tsp-.1,{y:'-=460',a:0},.4,'bounce');
 const two=S.tag('2 years',{x:X9(2)+3,y:RT-318,color:'gold',size:42,z:70}).from(tyr,{s:.4,a:0},.4,'back');S.sfx(tyr,'pop',.5);
 bob.to(t9-.05,{y:300,s:.86},.8);pend.to(t9-.05,{x:648},.8);pend.to(tla,{x:X9(3)+PW/2},1.2,'io');swing(tla,-10,.7);swing(tla+.7,0,2,damp(1.6,3.2));
 [tdf+.15,tco,tap].forEach((t,i)=>S.text('?',{size:170,x:X9(2+i)+PW/2,y:RT+172+(i%2?8:12),color:'gold',z:4,lift:8}).from(t,{s:.2,a:0,rot:-30},.45,'back').exit(B.b10.t0-.2,{a:0},.25).sway({rot:4,period:2.4,phase:i*.3}));

 // ================================================================== b10  both get a prize; the case and the technique decide
 const t10=B.b10.t0;
 S.nodes.filter(n=>n.o.z===-20&&n.t0>=t9).forEach((n,i)=>n.exit(t10-.2+(4-i)*.05,{sx:0},.3,'in'));stop.exit(t10-.2,{y:'+=400'},.35,'in');two.exit(t10-.2,{a:0,s:.6},.25,'in');S.sfx(t10-.15,'flip',.6);
 for(const[n,d]of[[tb,-1],[tr,1]])n.to(t10-.2,{x:d<0?-140:1220},.32,'in');
 const bk10=blocksIn(t10+.12);S.sfx(t10+.12,'slide',.6);
 pend.to(t10-.2,{x:PX,rot:0},.6,'io');bob.to(t10-.2,{y:320,s:1},.6);
 const tei=Math.max(A('b10','either')+.35,t10+.5),trs=A('b10','reasonable');bob.t1=tei;thread.t1=tei+.02;S.sfx(tei,'tear',.8);
 for(const[d,x,col,dir]of[[-1,TX.b,BIO,'right'],[1,TX.r,RES,'left']]){const r=rosette(540,PY+320,[col,col],{dir});r.show(tei);const o=d<0?r.tr:r.tl,land=tei+.85;
  for(const n of[r.parts.outer,r.parts.mid,r.parts.disc])n.set(-1,{wipe:.5}).to(land-.08,{wipe:1},.35,'io');o.from(land,{rot:d*-60,a:0},.4,'back');
  r.to(tei,{x:540+d*46,rot:d*10},.25,'out').to(tei+.25,{x,rot:d*-7},.65,'io').to(tei+.25,{y:690},.32,'out').to(tei+.57,{y:748},.33,'in').to(tei+.25,{s:.78},.65,'io').to(land+.05,{rot:0},.8,'spring');S.sfx(land,'thud',.6);
  const td=A('b10',"don't"),ts2=A('b10','expecting');r.to(td,{x:x-d*58,rot:-d*16},.45,'io').to(ts2-.1,{x,rot:0},.9,'spring');
  const gl=S.glow({x,y:748,r:230,color:'gold',a:.6,z:18});gl.from(land,{s:.2,a:0},.35,'out').to(land+.4,{a:.22},.8)}
 // the case (a film) and the technique (a gutta-percha cone in tweezers)
 const tca2=A('b10','case'),tte=A('b10','technique');
 const film=S.group({x:540,y:880,z:34,px:0,py:0});film.add(S.paper(G.rrect(-116,-148,232,296,22),{color:'pale',to:'#a9bfdc',lift:18,thick:6}),S.paper(G.rrect(-98,-130,196,260,14),{color:'#0c1222',to:'#1a2540',...flat,rim:-1,paint:c=>{c.save();c.scale(.36,.36);c.translate(0,-4);const P=(d,f)=>{c.fillStyle=f;c.beginPath();for(const p of G.svg(d)){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.fill()};c.fillStyle='rgba(150,165,190,.38)';c.fillRect(-320,20,640,400);c.fillStyle='rgba(12,18,34,.85)';c.beginPath();c.ellipse(-2,336,58,50,0,0,7);c.fill();for(const x of[-232,232]){c.save();c.translate(x,6);P(D.incisor,'rgba(190,203,222,.75)');c.restore()}P(D.incisor,'#c9d5e6');P(D.incisorDentin,'#aebdd2');P(D.incisorPulp,'#33405c');c.restore()}}));
 film.from(tca2-.05,{y:'+=620',rot:16},.65,'soft').sway({rot:.8,period:5});S.sfx(tca2,'slide',.6);
 const tCase=S.tag('Case',{x:540,y:1058,color:'cream',size:40,z:44}).from(tca2+.3,{s:.4,a:0},.35,'back');
 const tool=S.group({x:540,y:1186,z:36,px:0,py:0});
 for(const[rot,dy,L,band]of[[-9,-6,214,'#7857d6'],[7,10,214,'#c9d3de'],[-1,2,250,'#e6565b']]){const c=S.group({x:118,y:dy,rot,px:0,py:0});c.add(S.paper(G.svg(`M${-L} -2.5 C${-L*.6} -7 -40 -12 0 -14 L0 14 C-40 12 ${-L*.6} 7 ${-L} 2.5Z`),{color:'#f5a06a',to:'#dd7436',lift:9,thick:4,rough:.3,paint:q=>{q.fillStyle=band;q.fillRect(-22,-30,12,60);q.fillStyle='rgba(255,240,220,.35)';q.fillRect(-L,-8,L-24,4)}}));tool.add(c)}
 tool.from(tte-.05,{x:'+=0',y:'+=420',rot:60},.65,'soft').sway({rot:1.6,period:4});S.sfx(tte,'slide',.6);
 const tTec=S.tag('Technique',{x:540,y:1262,color:'cream',size:40,z:44}).from(tte+.3,{s:.4,a:0},.35,'back');
 const thl=A('b10','heal');for(const g of bk10)g.parts.les.to(A('b10','more')-.1,{s:1.1},.25,'out').to(thl-.05,{s:.42},1.1,'io');S.sfx(thl,'pop',.5);
 S.sfx(A('b10','expecting'),'tap',.5);S.cam.to(thl-.6,{s:1.04,y:6},2.4,'sine');

 S.coverAt=miss-.1;S.coverCam={s:1.1,x:0,y:60};
};
