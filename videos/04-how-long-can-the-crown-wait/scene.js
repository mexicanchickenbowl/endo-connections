// SHOT LIST (each beat is one full-stage picture; the order they lie in is the `order` of its group)
// b1 the stack     middle view, tall: the gold crown teeters on a pile of month pads over a root-filled molar, a calendar wheel turns behind; the camera sinks to the canals
// b2 the cabinet   still life: two graduated jars of extracted, crowned molars, 8 against 27 teeth = 1 to 3.38
// b3 the archive   deep perspective: the red cut-off cord slides from month 4 to day 60, two piles of claims 1 to 1.14
// b4 the gorge     wide landscape: a bridge of calendar days, teeth fall through before the gate that counts them
// b5 the reasons   the jar again, then close on a cracked molar: the price tag takes the crown away, forceps take the tooth
// b6 the page      flat and bright, macro: the die-cut dates drop out of a giant calendar page
// b7 the film      dark, close on the root tips, a lens; then the light leaves the film for the waiting crown
// b8 the chamber   extreme close-up from above, through the lens: the core is built up sheet by sheet
// b9 the seat      jaw in section: the crown goes home, and the tooth itself is the time line
const M=require('../kit2/material.js');
module.exports=(S,T)=>{
const {K,G,D,E,PAL,mix,lerp,clamp,rng,noise1,createCanvas,font,measure,TEX}=T,{cut,hole,plies,lines,foil,vessels}=M;
const B=S.B,at=(b,w,n)=>S.at(b,w,n),LO=+(process.env.KIT_LO||1),TAU=Math.PI*2,V='#cf4a33',V2='#8f2a20',CR='#f7f0df'; // V: calendar red, the accent of this video
S.world('house');S.opts.frame=false;S.headline('b1',{sub:"The studies don't agree."});

// ---------- tools ----------
const P=c=>PAL[c]||c,sh=s=>typeof s==='string'?G.svg(s):s,box=s=>{const b=G.bbox(sh(s));return[b.x,b.y,b.w,b.h]};
const path=(c,s)=>{c.beginPath();for(const p of sh(s)){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
const fill=(c,s,f)=>{path(c,s);c.fillStyle=P(f)||f;c.fill('evenodd')};
const inside=(c,s,f)=>{c.save();path(c,s);c.clip('evenodd');f(c);c.restore()};
const lin=(c,x0,y0,x1,y1,...st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach((q,i)=>Array.isArray(q)?g.addColorStop(q[0],P(q[1])):g.addColorStop(i/(st.length-1),P(q)));return g};
const rad=(c,x,y,r0,r1,...st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);st.forEach((q,i)=>Array.isArray(q)?g.addColorStop(q[0],P(q[1])):g.addColorStop(i/(st.length-1),P(q)));return g};
const glow=(c,x,y,r,rgb,a,ky=1)=>{c.save();c.globalCompositeOperation='screen';c.translate(x,y);c.scale(1,ky);c.fillStyle=rad(c,0,0,0,r,`rgba(${rgb},${a})`,[.45,`rgba(${rgb},${a*.4})`],[1,`rgba(${rgb},0)`]);c.fillRect(-r,-r,2*r,2*r);c.restore()};
const shade=(c,x,y,r,a,ky=1)=>{c.save();c.translate(x,y);c.scale(1,ky);c.fillStyle=rad(c,0,0,0,r,`rgba(3,6,20,${a})`,[.5,`rgba(3,6,20,${a*.45})`],[1,'rgba(3,6,20,0)']);c.fillRect(-r,-r,2*r,2*r);c.restore()};
// printed words: pressed a little into the paper
const ink=(c,t,x,y,z,o={})=>{const{color='night',w=700,al='center',a=1,press=.4}=o;c.save();c.font=font(z,w);c.textAlign=al;c.textBaseline='alphabetic';c.globalAlpha*=a;if(press){c.fillStyle=`rgba(255,250,232,${press})`;c.fillText(t,x+z*.012,y+z*.03)}c.fillStyle=P(color);c.fillText(t,x,y);c.restore()};
// a sheet painted freely on clear air; silhouette and shadow come from what was drawn
const bakeFree=([x0,y0,x1,y1],draw,o)=>{const w=x1-x0,h=y1-y0,res=(o.res||1.1)*LO,p=8,cw=Math.ceil((w+2*p)*res),ch=Math.ceil((h+2*p)*res);let f=createCanvas(cw,ch),c=f.getContext('2d');c.scale(res,res);c.translate(p-x0,p-y0);draw(c);c.setTransform(1,0,0,1,0,0);
 if(o.blur){const q=createCanvas(cw,ch),d=q.getContext('2d');d.filter=`blur(${o.blur*res}px)`;d.drawImage(f,0,0);d.filter='none';f=q;c=d}
 c.globalAlpha=1;c.globalCompositeOperation='source-atop';c.globalAlpha=o.tex??.42;c.fillStyle=c.createPattern(TEX,'repeat');c.fillRect(0,0,cw,ch);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 const sd=[];if(o.shadow!==0){const k=.25/res;for(const b of[5,14,34]){const m=Math.ceil(b*.75),t=createCanvas(Math.ceil(cw*k)+m*2,Math.ceil(ch*k)+m*2),q=t.getContext('2d');q.filter=`blur(${b*.25}px)`;q.drawImage(f,m,m,cw*k,ch*k);q.filter='none';q.globalCompositeOperation='source-in';q.fillStyle='#030920';q.fillRect(0,0,t.width,t.height);sd.push({c:t,p:m*4,w:t.width*4,h:t.height*4})}}
 return{face:f,sh:sd,x:x0-p,y:y0-p,w:cw/res,h:ch/res,b:{x:x0,y:y0,w,h}}};
const free=(b,draw,o={})=>{const n=S.paper(G.rect(b[0],b[1],b[2]-b[0],b[3]-b[1]),{px:0,py:0,lift:10,...o});n.bake=()=>n.sp||(n.sp=bakeFree(b,draw,n.o));return n};
const twin=(n,o={})=>{const m=S.paper(n.shape,{px:n.px,py:n.py,lift:n.o.lift,...o});m.bake=()=>n.bake();return m}; // several nodes, one baked sheet
// numerals and other marks cut right through the sheet (mask is painted white on clear)
const layer=(c,[x,y,w,h],draw)=>{const m=c.getTransform(),k=Math.hypot(m.a,m.b)||1,q=createCanvas(Math.max(1,Math.ceil(w*k)),Math.max(1,Math.ceil(h*k))),p=q.getContext('2d');p.scale(k,k);p.translate(-x,-y);p.fillStyle='#fff';p.strokeStyle='#fff';draw(p);return{q,k}};
const punch=(c,b,mask,paint,{depth=8,sh:s=.85,lip='rgba(255,240,205,.5)'}={})=>{const{q:A,k}=layer(c,b,mask),w=A.width,h=A.height,mk=()=>{const q=createCanvas(w,h);return[q,q.getContext('2d')]},[I,i]=mk(),[R,r]=mk();i.fillStyle='#000';i.fillRect(0,0,w,h);i.globalCompositeOperation='destination-out';i.drawImage(A,0,0);
 r.save();r.scale(k,k);r.translate(-b[0],-b[1]);paint(r);r.restore();r.shadowColor=`rgba(2,5,20,${s})`;r.shadowBlur=depth*1.4*k;r.shadowOffsetX=depth*.5*k;r.shadowOffsetY=depth*.8*k;r.drawImage(I,0,0);r.shadowColor='rgba(0,0,0,0)';r.globalCompositeOperation='destination-in';r.drawImage(A,0,0);
 if(lip){const[L,l]=mk();l.drawImage(A,1.2*k,1.6*k);l.globalCompositeOperation='destination-out';l.drawImage(A,0,0);l.globalCompositeOperation='source-in';l.fillStyle=lip;l.fillRect(0,0,w,h);c.drawImage(L,b[0],b[1],w/k,h/k)}c.drawImage(R,b[0],b[1],w/k,h/k)};
// show nodes through a moving opening: shape(t) gives an outline in stage pixels, or null for "not open yet"
const through=(shape,o,...kids)=>{S.group({t0:1e9,t1:o.t1}).add(...kids);return S.dyn((c,t)=>{const s=shape(t);if(!s)return;c.save();path(c,s);c.clip('evenodd');for(const k of kids)S._node(c,k,t,[1,0,0,1,0,0],1,0);c.restore()},o)};
// a pit cut into warm paper: the wall above throws a brown shadow in, the lower lip catches the light
const pit=(c,shape,{color,to,depth=10,sha=.7,lip='rgba(255,248,222,.95)',paint,w=2.2}={})=>{const s0=sh(shape),b=G.bbox(s0),m=c.getTransform(),k=Math.hypot(m.a,m.b)||1;c.save();path(c,s0);c.clip('evenodd');c.fillStyle=lin(c,b.x,b.y,b.x+b.w*.4,b.y+b.h,color,to||color);c.fillRect(b.x-2,b.y-2,b.w+4,b.h+4);if(paint){c.save();paint(c);c.restore()}
 c.shadowColor=`rgba(58,26,4,${sha})`;c.shadowBlur=depth*1.5*k;c.shadowOffsetX=depth*.5*k;c.shadowOffsetY=depth*.85*k;c.beginPath();c.rect(b.x-90,b.y-90,b.w+180,b.h+180);for(const q of s0){q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.fillStyle='#000';c.fill('evenodd');c.restore();c.save();c.lineJoin='round';path(c,s0);c.strokeStyle=lin(c,b.x,b.y,b.x+b.w*.5,b.y+b.h,'rgba(120,70,20,.4)',lip);c.lineWidth=w;c.stroke();c.restore()};
const wob=(seed,k=40,a=1)=>{const f=noise1(seed);return x=>f(x/k)*a};
const metalG=(c,x0,y0,x1,y1,k=0)=>lin(c,x0,y0,x1,y1,...['#fff0b6','#f6cd62','#e2a336','#f9dc88','#c98a26','#8f5a17'].map(q=>k<0?mix(q,'#2a1406',-k):mix(q,'#fff6d8',k)));

// a piece of gilded card: warm shadow and warm edges, so stacked gold stays gold
const gild=(c,shape,{color='#eab13c',to,lift=5,rough=.5,seed,paint,a=1,hi=.8,lo=.55,w=1.7,tex=.16,sc='58,22,0',sa=.72,hc='255,246,196',lc='104,44,2'}={})=>{const s0=sh(shape),b=G.bbox(s0),s=T.roughen(s0,rough,seed||1+(Math.abs(Math.round(b.x*7+b.y*13+b.w*3))%997)),m=c.getTransform(),k=Math.hypot(m.a,m.b)||1;c.save();c.globalAlpha*=a;path(c,s);
 if(lift){c.shadowColor=`rgba(${sc},${sa})`;c.shadowBlur=lift*1.5*k;c.shadowOffsetX=lift*.45*k;c.shadowOffsetY=lift*.8*k}c.fillStyle=to?lin(c,b.x+b.w*.2,b.y,b.x+b.w*.45,b.y+b.h,color,to):P(color);c.fill('evenodd');c.shadowColor='rgba(0,0,0,0)';c.shadowBlur=c.shadowOffsetX=c.shadowOffsetY=0;c.clip('evenodd');if(paint){c.save();paint(c);c.restore()}
 if(tex){c.save();c.globalAlpha*=tex;c.fillStyle=c.createPattern(TEX,'repeat');c.scale(1/k,1/k);c.fillRect(b.x*k-4,b.y*k-4,b.w*k+8,b.h*k+8);c.restore()}
 c.lineJoin='round';c.lineWidth=w*2;c.save();c.translate(w*.6,w*.8);path(c,s);c.strokeStyle=`rgba(${hc},${hi})`;c.stroke();c.restore();c.save();c.translate(-w*.6,-w*.8);path(c,s);c.strokeStyle=`rgba(${lc},${lo})`;c.stroke();c.restore();c.restore()};
const card=(c,shape,o={})=>gild(c,shape,{color:'#fff8e6',to:'#e9d9b2',sc:'60,34,10',sa:.6,hc:'255,255,248',hi:.9,lc:'120,84,36',lo:.35,w:1.1,tex:.3,...o}); // cream paper
// ---------- the gold crown: a cast full crown seen a little from below, so the hollow inside shows ----------
// tooth coordinates: cusp tips -312, margin about -62, widest at -205
const GOLD=['#fff3bf','#fbd669','#eab13c','#cf8d24','#a9671a','#7b4712','#4f2a0a'];
const CRN='M-131 -62 C-158 -112 -198 -150 -194 -217 C-191 -276 -164 -310 -120 -310 C-90 -311 -72 -288 -50 -277 C-30 -301 -12 -313 14 -311 C40 -309 52 -285 72 -273 C92 -295 112 -305 142 -299 C184 -291 198 -249 194 -205 C190 -150 155 -110 132 -60 C98 -95 -94 -97 -131 -62Z';
// three cusps as tongues that touch at the grooves and run out on the wall
const LOBES=[[[-191,-214],[-183,-268],[-152,-300],[-114,-303],[-80,-285],[-55,-270],[-52,-214],[-60,-150],[-84,-106],[-116,-98],[-150,-132],[-178,-172]],[[-46,-268],[-24,-292],[12,-305],[44,-292],[68,-268],[69,-214],[58,-148],[32,-104],[-6,-101],[-36,-140],[-49,-208]],[[76,-266],[104,-288],[140,-293],[174,-274],[190,-226],[184,-176],[158,-138],[122,-104],[94,-112],[79,-150],[73,-206]]];
const crownIn=c=>{ // far wall of the hollow, seen through the opening
 cut(c,G.ellipse(0,-60,131,40),{color:'#c98c2b',to:'#6d3d10',lift:0,rough:.4,rim:1.4});
 hole(c,G.ellipse(0,-62,118,31),{color:'#3a1c07',to:'#8d5718',depth:9,rough:.4,lip:'rgba(255,214,130,.85)',paint:q=>{for(let i=1;i<4;i++)gild(q,G.ellipse(0,-62+i*7,118-i*9,31-i*3),{color:mix('#8a5414','#d99a30',i/4),to:mix('#6b3a0c','#f0bb52',i/4),lift:2,rough:.3,w:.8,hi:.35,lo:.3,tex:.1});q.fillStyle=lin(q,0,-96,0,-30,'rgba(20,7,0,.92)',[.45,'rgba(40,16,0,.45)'],[1,'rgba(255,200,100,.12)']);q.fillRect(-130,-100,260,80);cut(q,G.strip([[-92,-44],[-40,-35],[20,-33],[84,-42]],t=>4*Math.sin(Math.PI*t)),{color:'#ffe6a4',a:.7,lift:0,rim:0,tex:0})}})};
const crownOut=c=>{const s=sh(CRN);
 gild(c,CRN,{color:'#d3942c',lift:0,rough:.4,w:2,paint:q=>{q.fillStyle=lin(q,-196,-240,198,-150,[0,'#9a5a0c'],[.07,'#e8a322'],[.2,'#ffee9c'],[.3,'#ffd44c'],[.52,'#eda01c'],[.72,'#b9690c'],[.88,'#8a4a08'],[.95,'#e39a2c'],[1,'#9a5a0c']);q.fillRect(-220,-330,440,320);
  // the wall below the cusps turns under: three strips, each a little darker
  [[-150,.16],[-122,.2],[-98,.26]].forEach(([y,a])=>cut(q,`M-230 ${y} C-120 ${y+16} -60 ${y+22} 0 ${y+22} C70 ${y+22} 130 ${y+14} 230 ${y-6} L230 10 L-230 10Z`,{color:'#5a2e08',a,lift:4,rough:.8,rim:.8,tex:.2}));
  // cusps: sheets stacked toward a tip high on the crown, cut close together at the top and far apart below, as on a real slope
  LOBES.forEach((p,i)=>{const d=[0,.1,.24][i],k=x=>mix(x,'#5b2f0a',d),L=G.smooth(p),cx=[-136,4,126][i],cy=[-272,-276,-266][i];[[0,'#e2930f'],[.17,'#f3ad1d'],[.36,'#fdc634'],[.57,'#ffdf62'],[.77,'#fff3b0']].forEach(([t,v],j)=>gild(q,L.map(o=>o.map(([x,y])=>[lerp(x,cx,t),lerp(y,cy,t*(y>cy?1:.8))])),{color:k(v),to:k(mix(v,'#c46a06',.5)),lift:j?4:8,rough:.5+j*.12,w:1.4,hi:.62,lo:.3,sa:.5,tex:.08,paint:j<3?z=>{ // the dark horizon that polished metal shows, with a bright floor under it
    const y0=-206+j*3;path(z,G.smooth([[cx-90,y0+16],[cx-44,y0+2],[cx,y0-5],[cx+44,y0+3],[cx+90,y0+20],[cx+90,y0+52],[cx+40,y0+34],[cx,y0+28],[cx-40,y0+33],[cx-90,y0+50]]));z.fillStyle='rgba(140,66,0,.5)';z.fill();path(z,G.smooth([[cx-90,y0+58],[cx-40,y0+42],[cx,y0+37],[cx+40,y0+43],[cx+90,y0+60],[cx+80,-90],[cx-80,-90]]));z.fillStyle='rgba(255,226,120,.42)';z.fill()}:undefined}))});
  // grooves run down from the notches and end in a pit
  for(const[x0,y0,x1,y1]of[[-50,-280,-56,-150],[72,-276,72,-158]]){lines(q,[[[x0,y0],[x0-3,(y0+y1)/2],[x1,y1]]],{color:'#3b1c05',w:6,a:.75,taper:.7,emboss:.45});hole(q,G.ellipse(x1,y1+3,4.4,5),{color:'#2a1303',depth:3,rough:0})}
  foil(q,-200,-316,400,262,{angle:-24,a:.34});
  // polished: crisp slips of light, not blur
  cut(q,G.strip([[-181,-250],[-187,-214],[-176,-174],[-152,-134]],t=>2+13*Math.sin(Math.PI*Math.min(1,t*1.02))),{color:'#fffdf0',lift:1.5,a:.96,rim:0,tex:0});cut(q,G.ellipse(-140,-113,5,8),{color:'#fffdf0',lift:1,a:.9,rim:0,tex:0});
  cut(q,G.strip([[-160,-287],[-138,-302],[-112,-303]],t=>1+7*Math.sin(Math.PI*t)),{color:'#fffef6',lift:1,a:1,rim:0,tex:0});cut(q,G.strip([[-16,-291],[6,-304],[30,-300]],t=>1+7*Math.sin(Math.PI*t)),{color:'#fffef6',lift:1,a:1,rim:0,tex:0});cut(q,G.strip([[104,-280],[126,-291],[148,-289]],t=>1+5*Math.sin(Math.PI*t)),{color:'#fff3cf',lift:1,a:.85,rim:0,tex:0});
  cut(q,G.strip([[184,-222],[180,-178],[160,-136],[143,-104]],t=>1+8*Math.sin(Math.PI*t)),{color:'#ffc36c',lift:0,a:.7,rim:0,tex:0})}});
 // rolled margin
 cut(c,G.strip([[-131,-63],[-92,-84],[0,-92],[92,-83],[132,-61]],8),{color:'#ffe49a',to:'#b87a24',lift:3,rough:.3,rim:.8})};
const crown=(o={},r=1.5)=>{const g=S.group({px:0,py:-80,...o});g.in=free([-150,-108,150,-12],crownIn,{lift:5,res:r,tex:.2});g.out=free([-204,-320,204,-50],crownOut,{lift:14,res:r,tex:0});g.add(g.in,g.out);return g};

// ---------- a month: a pad with thirty die-cut days along its edge. Origin: middle of its lower edge ----------
const PW=560,PH=44,DAY=[...Array(30)].map((_,i)=>[-96+(i%15)*25,-PH+9.4+(i>14?15.6:0)]);
const pad=(c,n,{lit=0}={})=>{const w=PW/2,r=rng(n*17+3);
 cut(c,G.rrect(-w,-5,PW,5,2),{color:'#8d2a1c',to:'#64180f',lift:0,rough:.4}); // board
 for(let i=0;i<3;i++){const y=-5-(i+1)*2.1;card(c,`M${-w+4+r()*4} ${y+3} L${-w+4} ${y} L${w-3-r()*8} ${y} L${w-3-r()*6} ${y+3}Z`,{color:mix('#fffaec','#d8c598',r()*.5),lift:1.2,rough:.3,w:.5})}
 card(c,`M${-w+2} ${-PH} L${w-4} ${-PH} L${w-2} -11 L${-w+1} -11Z`,{lift:2.5,rough:.7});
 for(const[x,y]of DAY){const on=lit>DAY.indexOf(DAY.find(d=>d[0]===x&&d[1]===y))/30;hole(c,G.rrect(x-9.4,y-5.4,18.8,11.8,2.2),{color:on?'#ee6a4c':'#cdbb8f',to:on?'#c2402a':'#a8925f',depth:2.4,rough:.15,lip:'rgba(255,255,250,.9)',tex:.2})}
 // red tab with the name of the month, folded round the left end
 gild(c,`M${-w-5} ${-PH-2} L-124 ${-PH-2} L-113 ${-PH/2-1} L-124 2 L${-w-5} 2Z`,{color:'#de5a40',to:'#b23822',lift:4,sc:'40,6,0',hc:'255,214,196',hi:.7,lc:'80,12,4',w:1.2,tex:.35});
 lines(c,[[[-w+1,-PH+2.5],[-127,-PH+2.5],[-118.5,-PH/2-1],[-127,-2.5],[-w+1,-2.5]]],{color:'#ffd98c',w:1.2,a:.75});
 ink(c,'Month '+n,-w/2-64,-PH/2+12,37,{color:'#fff8e8',press:0})};
const padN=(n,o={},r=1.8,lit=0)=>free([-PW/2-9,-PH-5,PW/2+6,4],c=>pad(c,n,{lit}),{px:0,py:0,lift:9,res:r,tex:0,...o});

// ---------- wood, brass, teeth out of the mouth ----------
const grainOf=(c,x,y,w,h,seed,a=.22,step=5)=>{const f=noise1(seed),g=noise1(seed+9);for(let j=0;j<h/step;j++){const Y=y+(j+.5)*step,p=[];for(let X=x;X<=x+w+14;X+=14)p.push([X,Y+f(X/170+j*.21)*step*2.2+g(X/45+j)*1.1]);lines(c,[p],{color:j%3?'#180b04':'#e0a866',w:j%3?1.2:.8,a:a*(.45+.55*Math.abs(f(j*.7)))})}};
const plank=(c,s,col,to,seed,o={})=>{const b=G.bbox(sh(s));cut(c,s,{color:col,to,lift:6,rough:.7,rim:1.1,tex:.3,...o,paint:q=>{grainOf(q,b.x,b.y,b.w,b.h,seed,o.g??.3,o.step);o.paint&&o.paint(q)}})};
const brass=(c,s,o={})=>gild(c,s,{color:'#ffe08a',to:'#a76a1c',lift:3,w:1,...o});
// an extracted, crowned molar (or premolar), drawn in tooth units at scale k; the sprite is shared by every copy
const ROOTM='M-126 -70 L124 -70 C140 -6 158 64 160 146 C160 220 150 286 132 324 C124 342 108 342 102 324 C92 268 82 196 58 128 C44 88 24 54 0 48 C-24 54 -42 88 -54 128 C-74 196 -78 270 -90 326 C-96 344 -112 344 -120 326 C-142 282 -160 222 -160 146 C-158 64 -140 -6 -126 -70Z',ROOTP='M-78 -70 L78 -70 C88 20 86 110 66 200 C54 262 34 320 10 340 C-2 350 -12 344 -20 330 C-48 280 -66 210 -76 130 C-84 60 -84 0 -78 -70Z';
const rootOut=(c,pm,fine)=>{const R=pm?ROOTP:ROOTM;gild(c,R,{color:'#f6dfae',to:'#b98242',lift:0,sc:'50,24,6',hc:'255,250,230',lc:'96,54,16',lo:.6,w:5,tex:.2,paint:q=>{for(const[d,col,to]of[[9,'#f9e8c2','#cf9d5c'],[17,'#fdf1d6','#e0b77a']])gild(q,[T.G.offset(sh(R),-d)[0]],{color:col,to,lift:7,sc:'70,36,8',sa:.5,hc:'255,252,238',lc:'120,74,26',lo:.3,w:3,tex:.1});
  const L=[];if(fine)for(let k=0;k<26;k++){const y=-40+k*11,w=noise1(k+3);L.push([...Array(13)].map((_,i)=>[-150+i*25,y+Math.sin(i/12*Math.PI)*9+w(i)*2]))}else for(let k=-3;k<4;k++)L.push([[k*36,-60],[k*42,60],[k*(pm?18:39),260]]);lines(q,L,fine?{color:'#8a5a28',w:1,a:.26}:{color:'#8a5a28',w:3.4,a:.28,taper:.5});q.fillStyle=lin(q,0,-70,0,30,'rgba(70,30,6,.75)','rgba(70,30,6,0)');q.fillRect(-200,-80,400,120)}})};
const specimen=(c,k,o={})=>{c.save();c.scale(k*(o.flip?-1:1),k);rootOut(c,o.pm);if(!o.bare){if(o.pm){c.scale(.66,1);crownOut(c)}else crownOut(c)}c.restore()};
const specBox=k=>[-205*k-4,-320*k-4,205*k+4,345*k+4];

// ---------- b1: the stack ----------
// a calendar wheel behind everything: month ring with cogs, day ring, moon ring. It moves on one tooth at a time
const letters='JFMAMJJASOND',pol=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r];
const wheelOut=c=>{const teeth=[];for(let i=0;i<72;i++){const a=i/72*TAU,d=TAU/72;for(const[k,R]of[[.0,664],[.16,690],[.5,690],[.66,664]])teeth.push(pol(R,a+k*d))}
 cut(c,[teeth,G.ellipse(0,0,352)[0]],{color:'#23407a',to:'#101d40',lift:0,rough:.4,rim:1.8,paint:q=>{q.fillStyle=rad(q,-120,-60,120,720,'rgba(120,170,240,.42)',[.5,'rgba(70,120,210,.12)'],[1,'rgba(4,8,30,.5)']);q.fillRect(-720,-720,1440,1440)}});
 hole(c,[G.ellipse(0,0,646)[0],G.ellipse(0,0,558)[0]],{color:'#14234b',to:'#0b1431',depth:9,rough:.4,lip:'rgba(150,190,255,.5)'});
 for(let i=0;i<12;i++){const a0=i*30-90+1.6,a1=a0+26.8,m=(i*30-90+15)*Math.PI/180;cut(c,G.arc(0,0,562,642,a0,a1),{color:i%2?'#31579c':'#284a88',to:i%2?'#1d3568':'#182d5a',lift:6,rough:.5,rim:1.3});
  c.save();c.translate(...pol(602,m));c.rotate(m+Math.PI/2);ink(c,letters[i],0,24,66,{color:'#f0bd52',press:0});c.globalAlpha=.55;c.fillStyle='rgba(255,246,206,.8)';c.restore()}
 // days: 31 plates with engraved numerals
 for(let i=0;i<31;i++){const m=(i+.5)/31*TAU-Math.PI/2,d=360/31;cut(c,G.arc(0,0,474,548,i*d-90+.7,(i+1)*d-90-.7),{color:mix('#20386e','#2f5296',(i%3)/3),to:'#152750',lift:4,rough:.4,rim:1});c.save();c.translate(...pol(511,m));c.rotate(m+Math.PI/2);ink(c,String(i+1),0,12.5,35,{color:'#cfe0fb',press:0,a:.92});c.restore()}
 for(const[R,w]of[[655,3],[553,3.4],[467,3.4],[360,3]]){c.save();c.strokeStyle='#d99a33';c.lineWidth=w;c.beginPath();c.arc(0,0,R,0,7);c.stroke();c.strokeStyle='rgba(255,240,190,.6)';c.lineWidth=1.1;c.beginPath();c.arc(-.8,-1.1,R,0,7);c.stroke();c.restore()}
 // moons: twelve phases of gold leaf on night
 hole(c,[G.ellipse(0,0,460)[0],G.ellipse(0,0,368)[0]],{color:'#0e1838',to:'#080f26',depth:9,rough:.4,lip:'rgba(150,190,255,.5)'});
 for(let i=0;i<12;i++){const a=i*TAU/12+TAU/24,[x,y]=pol(414,a),R=33,f=Math.cos(i/12*TAU),w=i<=6;cut(c,G.ellipse(x,y,R),{color:'#263d72',to:'#142248',lift:5,rough:.3,rim:1.1});const p=[];for(let k=0;k<=24;k++){const q=-Math.PI/2+k/24*Math.PI;p.push([x+(w?1:-1)*Math.cos(q)*R*.94,y+Math.sin(q)*R*.94])}for(let k=24;k>=0;k--){const q=-Math.PI/2+k/24*Math.PI;p.push([x+(w?1:-1)*Math.cos(q)*R*.94*f,y+Math.sin(q)*R*.94])}if(i)gild(c,[p],{color:'#ffd976',to:'#c98524',lift:3,rough:.2,w:1})}
 const r=rng(6);for(let i=0;i<90;i++){const a=r()*TAU,R=374+r()*80;const[x,y]=pol(R,a);c.fillStyle=`rgba(255,232,170,${.3+r()*.6})`;c.beginPath();c.arc(x,y,.8+r()*1.6,0,7);c.fill()}};
const wheel=S.group({x:540,y:900,z:-420,order:-20}),wA=free([-700,-700,700,700],wheelOut,{lift:22,res:.95,tex:.18});wheel.add(wA);
const dusk1=free([-340,300,1420,2350],c=>{c.fillStyle=rad(c,540,860,60,900,'#3d679f',[.3,'#25457c'],[.62,'#122348'],[1,'#0a1229']);c.fillRect(-340,300,1760,2050);
 // a star chart, engraved
 for(const R of[118,176,236,298,362])lines(c,[[...G.ellipse(540,900,R)[0],G.ellipse(540,900,R)[0][0]]],{color:'#b9d2f7',w:R%2?1:1.6,a:.2,emboss:.12});for(let i=0;i<72;i++){const a=i/72*TAU,R0=i%6?298:118;lines(c,[[[540+Math.cos(a)*R0,900+Math.sin(a)*R0],[540+Math.cos(a)*(i%2?318:362),900+Math.sin(a)*(i%2?318:362)]]],{color:'#b9d2f7',w:i%6?1:1.4,a:i%6?.24:.17})}
 const r=rng(21),st=[];for(let i=0;i<46;i++){const a=r()*TAU,R=60+r()*300;st.push([540+Math.cos(a)*R,900+Math.sin(a)*R])}for(let i=0;i<st.length;i++){const q=st[i];let b=null,d=1e9;for(let j=i+1;j<st.length;j++){const e=Math.hypot(st[j][0]-q[0],st[j][1]-q[1]);if(e<d){d=e;b=st[j]}}if(b&&d<120)lines(c,[[q,b]],{color:'#ffdc9a',w:1.2,a:.32})}
 for(const[x,y]of st)gild(c,G.star(x,y,1.8,4+r()*6,4),{color:'#ffe9ab',to:'#e0a040',lift:2,rough:0,w:.4,tex:0})},{shadow:0,lift:0,z:-560,order:-21,res:.75,tex:.35});
const pool=S.glow({x:470,y:820,r:560,color:'#ffb04a',a:.38,z:-300,order:-19});

const SC=1.12,TY=1496,OFFC=n=>-300-n*PH+23; // the tooth's origin on the stage, and where the crown sits on n pads
const col=S.group({x:540,y:TY,s:SC,order:-10,px:0,py:0});
const jaw=K.jaw(S,{x:0,y:0,s:1,pulp:'orange',seed:9}),tooth=jaw.parts.tooth;for(const q of Object.values(tooth.parts))q.o.res=1.5;jaw.parts.bone.o.res=1.1;
// after the root canal: gutta-percha cut level with the orifices, cotton over it, a temporary filling on top
const CAV='M-56 -272 C-36 -290 -14 -300 12 -300 C40 -298 54 -280 73 -265 L84 -200 L99 -160 L101 -124 C100 -96 94 -66 84 -44 C62 -36 42 -44 22 -50 C8 -53 -6 -53 -20 -50 C-42 -44 -60 -36 -82 -44 C-92 -64 -100 -96 -100 -126 L-97 -160 L-74 -200Z';
const inTooth=(d,o)=>{const n=S.paper(d,{lift:0,thick:0,rim:0,shadow:0,plies:0,rough:.3,res:1.5,tex:.25,...o});tooth.add(n);return n};
const temp=inTooth(CAV,{color:'#8fa9c9',paint:c=>{hole(c,CAV,{color:'#b98a4c',to:'#7c5228',depth:10,rough:.3,lip:'rgba(255,248,226,.8)'});
 // cotton: one soft wad, torn in layers, with loose fibres
 const r=rng(8);inside(c,CAV,q=>{[[-128,'#cfd8e2','#aab8c8'],[-112,'#e2e8ee','#bcc8d5'],[-97,'#f1f4f7','#cfd8e1'],[-80,'#ffffff','#dfe5ec']].forEach(([y,A,Z],i)=>{const f=noise1(i+4),p=[];for(let x=-104;x<=104;x+=5)p.push([x,y-9*Math.abs(Math.sin(x/21+i*1.3))+f(x/16)*7]);cut(q,[[...p,[104,-30],[-104,-30]]],{color:A,to:Z,lift:4,rough:1.2,rim:.8,tex:.2})});
  for(let i=0;i<150;i++){const x=-88+r()*178,y=-140+r()*96,a=r()*6.3,l=8+r()*15;lines(q,[G.smooth([[x,y],[x+Math.cos(a)*l*.6,y+Math.sin(a)*l*.45],[x+Math.cos(a+.9)*l,y+Math.sin(a+.9)*l*.7]],false)[0]],{color:r()>.42?'#ffffff':'#8b9cb0',w:.7+r()*.6,a:.75})}
  cut(q,'M-100 -320 L100 -320 L100 -160 C60 -148 20 -164 -20 -153 C-50 -147 -70 -158 -100 -150Z',{color:'#e6ecf2',to:'#a9b9ca',lift:8,rough:1.2,rim:1.3,paint:z=>{cut(z,'M-48 -266 C-30 -282 -10 -290 12 -290 C34 -288 48 -272 64 -258 L71 -198 L78 -168 C50 -160 20 -174 -20 -164 C-48 -158 -62 -168 -78 -162 L-64 -200Z',{color:'#f4f7fa',to:'#cbd6e2',lift:4,rough:.8});cut(z,'M-38 -258 C-22 -271 -6 -277 12 -277 C28 -276 40 -264 53 -250 L59 -200 L64 -184 C40 -178 16 -188 -16 -180 C-40 -174 -50 -182 -62 -178 L-53 -202Z',{color:'#ffffff',to:'#e2e9f0',lift:4,rough:.8});const p=rng(3);for(let i=0;i<90;i++){z.fillStyle=p()>.5?'rgba(120,140,164,.35)':'rgba(255,255,255,.7)';z.beginPath();z.arc(-90+p()*180,-296+p()*140,.7+p()*1.5,0,7);z.fill()}}})})}});
const PX=[-6,12,-9,7],PR=[-.35,.12,.3,.85],pads=[1,2,3,4].map((n,i)=>padN(n,{x:PX[i],y:-300-i*PH,rot:PR[i]},1.8,1));
const cr1=crown({y:OFFC(4),x:10,rot:5.5});
col.add(jaw,...pads,cr1);
// close to us, dark and out of focus: the rim of a second wheel, geared to the first
const nearCog=(c,R,n,seed=1)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*TAU,d=TAU/n;for(const[k,q]of[[0,R],[.1,R+R*.1],[.42,R+R*.1],[.52,R]])p.push(pol(q,a+k*d))}cut(c,[p],{color:'#16244a',to:'#070d20',lift:0,rim:2.2,rough:.6,tex:.2});for(const[q,w]of[[.9,7],[.62,4]]){hole(c,[G.ellipse(0,0,R*q)[0],G.ellipse(0,0,R*q-w*3)[0]],{color:'#0a1128',depth:7,lip:'rgba(150,185,240,.4)'});c.save();c.strokeStyle='rgba(214,152,52,.75)';c.lineWidth=w*.6;c.beginPath();c.arc(0,0,R*q-w*4.2,0,7);c.stroke();c.restore()}for(let i=0;i<n;i+=2)lines(c,[[pol(R*.66,(i+.3)/n*TAU),pol(R*.8,(i+.3)/n*TAU)]],{color:'#8fb0ea',w:3,a:.3})};
const cogN=(R,n,o={})=>free([-R*1.12,-R*1.12,R*1.12,R*1.12],c=>nearCog(c,R,n),{blur:2.6,lift:46,res:.75,tex:.12,...o});
const fg1=cogN(262,30,{x:-26,y:1452,z:86,order:-2}),fg1b=cogN(200,24,{x:1168,y:1432,z:86,order:-2});

// t=0: the crown is already up on three months and rocking; the fourth goes in on "wait"
{const cw=at('b1','crown'),wt=at('b1','wait'),af=at('b1','after'),rt=at('b1','root'),cn=at('b1','canal');
 cr1.set(-1,{y:OFFC(3),x:-6,rot:-4}).to(-.2,{rot:3,x:6},.55,'sine').to(.4,{rot:-3,x:-4},.5,'sine');
 // the wheel moves on one notch for every stressed word
 [['long',5],['can',5],['crown',5],['wait',5]].reduce((r,[w,d])=>{const t=at('b1',w)-.06;wA.to(t,{rot:r+d},.34,'back');fg1.to(t,{rot:-(r+d)*2.4},.34,'back');fg1b.to(t,{rot:-(r+d)*3},.34,'back');S.sfx(t,'tick',.5);return r+d},0);
 pads.slice(0,3).forEach((p,i)=>{const t=at('b1','long')-.05+i*.07;p.to(t,{x:PX[i]+(i%2?-9:9)},.12,'out').to(t+.12,{x:PX[i]},.45,'spring')});
 cr1.to(cw-.12,{y:OFFC(3)+5,rot:-1},.1,'in').to(cw-.02,{y:OFFC(4)-58,rot:-5,x:-2},.3,'out').to(wt-.12,{y:OFFC(4),rot:5.5,x:10},.2,'in').to(wt+.08,{y:'-=9',rot:7},.12,'out').to(wt+.2,{y:'+=9',rot:5.5},.5,'spring');
 pads[3].from(wt-.42,{x:900,rot:9},.32,'out');S.sfx(wt-.36,'slide',.7);S.sfx(wt+.05,'thud',.9);
 pads.forEach((p,i)=>{p.to(wt+.05,{sy:.9,y:'+='+(i*3.6)},.07,'out').to(wt+.12,{sy:1,y:'-='+(i*3.6)},.4,'spring')});
 // then we sink past the months, down the tooth, to the filled canals
 const sk=af-.05,dy=-452;col.to(sk,{y:TY+dy},1.05,'io');wheel.to(sk,{y:900+dy*.72},1.05,'io');dusk1.to(sk,{y:dy*.6},1.05,'io');pool.to(sk,{y:820+dy*.3},1.05,'io');fg1.to(sk,{y:1452+dy*2.9},1.0,'io');fg1b.to(sk,{y:1432+dy*2.9},1.0,'io');S.sfx(sk+.1,'whoosh',.4);
 cr1.sway({rot:1,period:2.6});
 // the filled canals light up from the orifices to the tips
 const GPL='M-81 -46 C-92 -26 -96 -10 -100 6 C-110 58 -118 110 -119 164 C-118 220 -112 268 -106 300 C-104 268 -104 220 -99 166 C-95 112 -83 62 -68 14 C-62 -10 -56 -28 -50 -44 C-60 -40 -72 -40 -81 -46Z',GPR='M83 -46 C92 -26 97 -14 102 6 C114 58 124 110 125 164 C126 220 122 268 119 298 C115 268 113 220 106 166 C100 112 86 62 70 14 C64 -12 58 -28 52 -44 C62 -40 74 -40 83 -46Z';
 tooth.add(S.dyn((c,t)=>{const u=clamp((t-rt+.15)/.75),v=clamp((t-cn-.05)/.5);if(u<=0)return;c.save();c.globalCompositeOperation='screen';for(const p of[GPL,GPR]){path(c,p);c.save();c.clip();const y=lerp(-60,330,E.sine(u));c.fillStyle=lin(c,0,y-190,0,y+30,'rgba(255,170,60,0)',[.75,'rgba(255,214,120,.85)'],[1,'rgba(255,170,60,0)']);c.fillRect(-140,-60,280,390);c.globalAlpha=v*(.6+.16*Math.sin(t*7));c.fillStyle='#ffb14a';c.fillRect(-140,-60,280,390);c.restore();if(v>0){c.save();c.globalAlpha=v*.95;c.shadowColor='rgba(255,150,40,1)';c.shadowBlur=34;c.strokeStyle='rgba(255,196,110,.9)';c.lineWidth=4;path(c,p);c.stroke();c.restore()}}c.restore()},{}));
 S.coverAt=af-.12;S.coverCam={s:1.04,x:0,y:78};}

// ---------- b2: the cabinet. Two jars on one brass rule: 1 unit = 146 px, 8 teeth to 27 = 1 to 3.38 ----------
const T2=B.b2.t0,U=146,FL=1192; // height of one unit, and the floor of both jars
const g2=S.group({order:1});
{const drawer=(c,x,y,w,h,sd)=>{cut(c,G.rrect(x-3,y-3,w+6,h+6,5),{color:'#120904',lift:0});plank(c,G.rrect(x,y,w,h,5),'#8b5a2d','#4a2b14',sd,{lift:4});plank(c,G.rrect(x+11,y+11,w-22,h-22,5),'#9a6734','#5b3619',sd+3,{lift:5});hole(c,G.rrect(x+19,y+19,w-38,h-38,4),{color:'#7a4d26',to:'#4e2e15',depth:5,rough:.5,paint:q=>grainOf(q,x,y,w,h,sd+5,.28)});
   const X=x+w/2,Y=y+h*.4;brass(c,G.add(G.rrect(X-40,Y-20,80,40,4),G.rrect(X-33,Y-13,66,26,2)),{lift:4});card(c,G.rrect(X-33,Y-13,66,26,2),{lift:0,paint:q=>lines(q,[[[X-22,Y-3],[X+20,Y-3]],[[X-22,Y+5],[X+6,Y+5]]],{color:'#7a5a34',w:2,a:.55})});
   c.save();c.shadowColor='rgba(10,4,0,.8)';c.shadowBlur=6;c.shadowOffsetY=5;c.strokeStyle='#b97a22';c.lineWidth=5;c.beginPath();c.ellipse(X,Y+36,15,13,0,0,7);c.stroke();c.restore();c.strokeStyle='#ffe9a8';c.lineWidth=1.6;c.beginPath();c.ellipse(X-.8,Y+35,15.6,13.4,0,2.4,5.2);c.stroke();brass(c,G.ellipse(X,Y+24,7),{lift:2})};
 g2.add(free([-120,500,1200,1460],c=>{c.fillStyle='#2a170b';c.fillRect(-120,500,1320,960);let n=0;for(let j=0;j<6;j++)for(let i=0;i<7;i++)drawer(c,-92+i*180+(j%2?-0:0),520+j*122,168,110,++n*7);
  // light from the upper left, dark toward the edges
  c.globalCompositeOperation='multiply';c.fillStyle=rad(c,330,760,120,900,'#fff2dc',[.35,'#c99f74'],[.7,'#5f4430'],[1,'#22160f']);c.fillRect(-120,500,1320,960);c.globalCompositeOperation='source-over';glow(c,280,740,520,'255,186,92',.3)},{shadow:0,lift:0,z:-260,res:.85,tex:.2}));
 // the shelf: top face, moulded front, shadow below
 g2.add(free([-120,1130,1200,1470],c=>{plank(c,G.rect(-120,1140,1320,92),'#c0854a','#80502a',41,{lift:0,step:7,paint:q=>{q.fillStyle=lin(q,0,1140,0,1166,'rgba(16,6,0,.75)','rgba(16,6,0,0)');q.fillRect(-120,1134,1320,40)}});
  plank(c,G.rect(-120,1228,1320,66),'#7d4e25','#4c2c13',43,{lift:8});cut(c,G.rect(-120,1226,1320,7),{color:'#e9b271',to:'#b98246',lift:2,rough:.4});plank(c,G.rect(-120,1292,1320,190),'#2c180c','#0d0603',47,{lift:0,paint:q=>{q.fillStyle=lin(q,0,1292,0,1330,'rgba(0,0,0,.75)','rgba(0,0,0,.2)');q.fillRect(-120,1290,1320,190)}});cut(c,G.rect(-120,1288,1320,8),{color:'#5b3619',to:'#3a200e',lift:5,rough:.4});for(let i=0;i<9;i++){const x=-60+i*150;gild(c,`M${x} 1238 L${x+26} 1238 L${x+20} 1286 L${x+6} 1286Z`,{color:'#a4682f',to:'#5c3515',lift:3,w:1,hi:.4})}},{lift:0,shadow:0,z:-40,res:.9,tex:.2}));
}
// glass: what lies behind the teeth, and what lies in front of them. Origin: middle of the jar floor
const JW=392,jarS=(h,d=0)=>{const w=JW/2+d,r=34;return`M${-w} ${-r} C${-w} ${-8+d} ${-w+12} ${18+d} ${-w+r+14} ${20+d} L${w-r-14} ${20+d} C${w-12} ${18+d} ${w} ${-8+d} ${w} ${-r} L${w} ${-h+58} C${w} ${-h+18} ${w-46} ${-h+8} ${w-52} ${-h-18} L${-w+52} ${-h-18} C${-w+46} ${-h+8} ${-w} ${-h+18} ${-w} ${-h+58}Z`};
const jarBack=(c,h)=>{path(c,jarS(h));c.fillStyle=lin(c,-200,0,200,0,'rgba(196,222,250,.42)',[.12,'rgba(120,160,215,.24)'],[.5,'rgba(60,96,160,.30)'],[.9,'rgba(20,38,84,.42)'],[1,'rgba(160,200,245,.4)']);c.fill();inside(c,jarS(h),q=>{q.fillStyle=lin(q,0,-h,0,20,'rgba(10,20,52,.05)','rgba(8,14,40,.5)');q.fillRect(-220,-h-30,440,h+60);cut(q,G.ellipse(0,6,184,15),{color:'#8fb2dc',to:'#3f63a0',lift:0,a:.5})})};
const jarFront=(c,h,lid)=>{const E=jarS(h);inside(c,E,q=>{q.fillStyle=lin(q,-196,0,196,0,'rgba(255,255,255,.34)',[.05,'rgba(255,255,255,.05)'],[.93,'rgba(190,220,255,.04)'],[1,'rgba(214,234,255,.36)']);q.fillRect(-220,-h-30,440,h+60);
  cut(q,G.strip([[-168,-h+70],[-170,-h*.5],[-166,-46]],t=>4+15*Math.sin(Math.PI*Math.min(1,t*1.05))),{color:'#ffffff',lift:0,a:.5,rim:0,tex:0});cut(q,G.strip([[-140,-h+64],[-142,-h*.62],[-140,-h*.36]],t=>1+5*Math.sin(Math.PI*t)),{color:'#ffffff',lift:0,a:.4,rim:0,tex:0});cut(q,G.strip([[172,-h+90],[174,-h*.5],[170,-60]],t=>1+6*Math.sin(Math.PI*t)),{color:'#dcecff',lift:0,a:.5,rim:0,tex:0});
  cut(q,'M-200 0 C-120 16 120 16 200 0 L200 40 L-200 40Z',{color:'#dcebfb',to:'#7fa4d6',lift:0,a:.55,rim:1.2,tex:0})});
 c.save();c.lineJoin='round';path(c,E);c.strokeStyle='rgba(20,40,84,.55)';c.lineWidth=5;c.stroke();path(c,jarS(h,-1.6));c.strokeStyle='rgba(232,244,255,.85)';c.lineWidth=2.2;c.stroke();c.restore();
 // collar and ground-glass lid
 cut(c,G.rrect(-JW/2+40,-h-34,JW-80,20,9),{color:'#d5e6f8',to:'#7ea2d2',lift:4,a:.92,rim:1.4});if(lid){cut(c,`M${-JW/2+46} ${-h-34} C${-JW/2+50} ${-h-62} ${-60} ${-h-68} ${-24} ${-h-70} L24 ${-h-70} C60 ${-h-68} ${JW/2-50} ${-h-62} ${JW/2-46} ${-h-34}Z`,{color:'#b9d2ee',to:'#5d83ba',lift:5,a:.94,rim:1.4});cut(c,G.ellipse(0,-h-84,25,20),{color:'#d9e9fa',to:'#6b90c4',lift:4,rim:1.4});cut(c,G.ellipse(-8,-h-91,6,4),{color:'#ffffff',lift:0,rim:0})}};
// circles dropped in a jar settle by themselves; the teeth take their places
const settle=(n,w,r,sd)=>{const R=rng(sd),p=[...Array(n)].map((_,i)=>[(R()-.5)*(w-2*r),-r-i*r*.62]);for(let k=0;k<1500;k++){for(const q of p)q[1]+=.9;for(let m=0;m<4;m++){for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=p[i],b=p[j],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1e-3,o=2*r-d;if(o>0){const u=dx/d*o/2,v=dy/d*o/2;a[0]-=u;a[1]-=v;b[0]+=u;b[1]+=v}}for(const q of p){q[0]=clamp(q[0],-w/2+r,w/2-r);q[1]=Math.min(q[1],-r)}}}return p.sort((a,b)=>b[1]-a[1])};
const K2=.246,proto=[{},{flip:true},{pm:true}].map(o=>{const n=free(specBox(K2),c=>specimen(c,K2,o),{res:1.4,tex:.06,lift:7});n.t1=-1e8;return n});
const extent=(pm,flip,rot)=>{const a=rot*Math.PI/180,co=Math.cos(a),si=Math.sin(a),f=(flip?-1:1)*K2;let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9;for(const[q,k]of[[pm?ROOTP:ROOTM,1],[CRN,pm?.66:1]])for(const p of sh(q))for(const[x,y]of p){const u=x*f*k,v=y*K2,X=u*co-v*si,Y=u*si+v*co;X0=Math.min(X0,X);X1=Math.max(X1,X);Y0=Math.min(Y0,Y);Y1=Math.max(Y1,Y)}return[X0,X1,Y0,Y1]};
const jarAt=(x,h,n,sd,lid,r,level)=>{const b=free([-215,-h-120,215,34],c=>jarBack(c,h),{x,y:FL,shadow:0,lift:0,tex:.1}),f=free([-215,-h-120,215,34],c=>jarFront(c,h,lid),{x,y:FL,lift:16,tex:.08,sh:.35}),q=rng(sd+5),L=JW/2-13;
 const sp=settle(n,JW-22,r,sd).map(([X,Y])=>{const k=q()<.26?2:q()<.5?1:0,rot=(q()-.5)*330,e=extent(k===2,k===1,rot);return{k,rot,e,X:clamp(X,-L-e[0],L-e[1]),Y:Math.min(Y,8-e[3])}});
 // squeeze or stretch the pile until its highest tooth touches the level it stands for
 let lo=.3,hi=2.2;const top=f=>Math.min(...sp.map(p=>Math.min(8-p.e[3],p.Y*f)+p.e[2]));for(let i=0;i<40;i++){const m=(lo+hi)/2;top(m)<-level?hi=m:lo=m}
 const teeth=sp.map(p=>{const Y=Math.min(8-p.e[3],p.Y*lo),m=twin(proto[p.k],{x:x+p.X,y:FL+Y,rot:p.rot,lift:8,px:0,py:0});m.set(-1,{shade:clamp(q()*.13+(p.X>60?.05:0))});return m});return{b,f,teeth}};
const jA=jarAt(268,246,8,4,true,44,U),jB=jarAt(810,640,27,11,false,44,U*3.38);

// one rule for both jars
const rule=free([-40,-3.7*U,40,16],c=>{brass(c,G.rrect(-33,-3.66*U,66,3.66*U+12,7),{color:'#ffe395',to:'#b67a24',lift:0,w:1.8,paint:q=>{foil(q,-40,-560,80,580,{angle:-62,a:.5});for(let i=0;i<=36;i++){const y=-i*U/10,L=i%10?i%5?9:14:33;lines(q,[[[-33,y],[-33+L,y]],[[33,y],[33-L,y]]],{color:'#3f2206',w:i%10?1.7:3,a:.85})}}});for(let i=1;i<=3;i++)ink(c,i+'×',0,-i*U+38,36,{color:'#3a1d04',press:.5})},{x:539,y:FL,lift:12,res:1.3,tex:.2});
g2.add(jA.b,jB.b,rule,...jA.teeth,...jB.teeth,jA.f,jB.f);
// brass-framed names on the shelf edge
const plate=(t,x,w)=>free([-w/2-14,-38,w/2+14,38],c=>{brass(c,G.rrect(-w/2-10,-33,w+20,66,8),{lift:0,w:1.6});card(c,G.rrect(-w/2,-24,w,48,3),{lift:0,color:'#fffaf0',to:'#efe2c2',paint:q=>{q.fillStyle=lin(q,0,-24,0,-10,'rgba(60,34,10,.4)','rgba(60,34,10,0)');q.fillRect(-w/2,-24,w,16)}});for(const d of[-1,1])brass(c,G.ellipse(d*(w/2+5),0,3.4),{lift:1,color:'#fff0b8',w:.5});ink(c,t,0,13.5,39,{color:'#2a1608'})},{x,y:1259,lift:7,res:1.4,tex:.1});
const plA=plate('Within 4 months',268,322),plB=plate('After 4 months',810,300);g2.add(plA,plB);
// the sign: one side names the clinic, the other carries the figure
const board=(draw,A='#3a2110',Z='#1c0e06')=>free([-250,-122,250,122],c=>{plank(c,G.rrect(-238,-108,476,216,20),A,Z,61,{lift:0,rim:1.8,g:.2});brass(c,G.add(G.rrect(-228,-98,456,196,14),G.rrect(-222,-92,444,184,10)),{lift:3,w:.8});for(const x of[-216,216])brass(c,G.ellipse(x,-86,7),{lift:3});draw(c)},{px:0,py:-190,lift:24,res:1.3,tex:.15});
const goldType=(c,t,x,y,z,o={})=>{c.save();c.font=font(z,700);c.textAlign='center';c.textBaseline='alphabetic';if(o.ls)c.letterSpacing=o.ls+'px';const m=c.getTransform(),k=Math.hypot(m.a,m.b);for(let i=5;i>0;i--){c.fillStyle=mix('#6b390a','#3b1c04',i/5);c.fillText(t,x+i*.7,y+i*1.1)}c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=9*k;c.shadowOffsetY=7*k;c.shadowOffsetX=4*k;c.fillStyle=lin(c,0,y-z*.75,0,y,'#fff4bd',[.3,'#ffd95e'],[.52,'#f0a922'],[.6,'#ffdf7a'],[1,'#d98e18']);c.fillText(t,x,y);c.shadowColor='rgba(0,0,0,0)';c.lineWidth=1.4;c.strokeStyle='rgba(255,250,214,.75)';c.strokeText(t,x-.6,y-.8);c.restore()};
const capHat=(c,x,y,k)=>{c.save();c.translate(x,y);c.scale(k,k);cut(c,'M-40 6 L-40 34 C-20 50 20 50 40 34 L40 6Z',{color:'#29498a',to:'#14254c',lift:3});cut(c,'M0 -34 L86 4 L0 40 L-86 4Z',{color:'#4a78c4',to:'#1d3b78',lift:5,rim:1.4});brass(c,G.strip([[0,2],[50,14],[62,30],[62,58]],3.4),{lift:2,w:.5});brass(c,'M56 56 L68 56 L72 84 L52 84Z',{lift:2,w:.8});brass(c,G.ellipse(0,2,5),{lift:1,w:.5});c.restore()};
const signG=S.group({x:263,y:738,px:0,py:-190}),sF=board(c=>{capHat(c,0,-46,.88);ink(c,'One graduate clinic',0,70,44,{color:'#ffe9b4',press:0})}),sB=board(c=>{goldType(c,'3.38×',0,37,163,{ls:-5});ink(c,'Extraction rate',0,84,41,{color:'#ffe9b4',press:0})});
const chain=S.dyn(c=>{for(const x of[-190,190]){for(let i=0;i<9;i++){const y=-250+i*17;c.save();c.translate(x,y);c.strokeStyle='#6b3f10';c.lineWidth=5;c.beginPath();c.ellipse(0,0,i%2?2.4:6,10,0,0,7);c.stroke();c.strokeStyle='#f3c55c';c.lineWidth=2.2;c.beginPath();c.ellipse(-.7,-.9,i%2?2.4:6,10,0,0,7);c.stroke();c.restore()}}},{});
signG.add(chain,sB,sF);g2.add(signG);
// a molar on a thread, crowned late, then pulled
const big=S.group({x:812,y:984,px:0,py:-420}),bR=free([-170,-90,170,350],c=>rootOut(c),{lift:26,res:1}),bStump=free([-124,-260,124,-50],c=>cut(c,'M-116 -56 C-108 -120 -104 -180 -96 -226 C-92 -246 -70 -250 -40 -244 C-14 -240 14 -242 40 -246 C72 -250 92 -244 97 -226 C104 -180 108 -120 116 -56Z',{color:'#fbf3e2',to:'#d6bd8c',lift:0,rim:2,paint:q=>plies(q,'M-104 -70 C-98 -130 -94 -180 -88 -214 C-84 -234 -60 -236 -36 -230 C-12 -226 14 -228 36 -232 C66 -236 84 -232 88 -214 C94 -180 98 -130 104 -70Z',{n:2,step:13,color:'#f4e4c2',to:'#fffaf0',lift:4})}),{lift:10,res:1}),bC=crown({},1.1),thr=S.dyn(c=>{lines(c,[[[0,-700],[0,-318]]],{color:'#f1e2c0',w:4,a:.95,emboss:.3});c.strokeStyle='#f1e2c0';c.lineWidth=4;for(const y of[-66,-60])c.beginPath(),c.ellipse(0,y,122,10,0,0,3.14),c.stroke()},{});
big.add(thr,bR,bStump,bC);big.k.s=[{t:-1e9,d:0,a:.6,b:.6,e:E.lin}];g2.add(big);
const pm4=[1,2,3,4].map(n=>padN(n,{x:810+[-3,4,-2,3][n-1],y:FL+4-(n-1)*PH*.62,s:.62,rot:[-.4,.5,-.5,.6][n-1]},1.2,1));g2.add(...pm4);
// bottles close to us, out of the light
const nearB=(c,fl)=>{c.save();c.scale(fl,1);cut(c,'M-150 420 L-150 -120 C-150 -190 -96 -200 -92 -240 L-92 -330 L-108 -330 L-108 -372 L-10 -372 L-10 -330 L-26 -330 L-26 -240 C-22 -200 40 -190 40 -120 L40 420Z',{color:'#1c0f07',to:'#070302',lift:0,rim:0,tex:.1});c.strokeStyle='rgba(255,196,116,.6)';c.lineWidth=4;c.beginPath();c.moveTo(36,420);c.lineTo(36,-118);c.bezierCurveTo(36,-184,-24,-196,-28,-240);c.lineTo(-28,-326);c.stroke();cut(c,'M-150 20 L34 20 L34 190 L-150 190Z',{color:'#3a2412',to:'#1b0f07',lift:0,rim:0});c.restore()};
g2.add(free([-160,-380,170,430],c=>nearB(c,1),{x:-14,y:1010,blur:6,lift:44,z:80,res:.7,tex:.08}),free([-170,-380,160,430],c=>nearB(c,-1),{x:1100,y:1060,blur:6,lift:44,z:80,res:.7,tex:.08}));
// red threads: the levels, read off the rule
const lvl=(x0,x1,y,t0)=>S.dyn((c,t)=>{const u=E.out(clamp((t-t0)/.4));if(u<=0)return;const X=lerp(x0,x1,u);c.save();c.shadowColor='rgba(30,4,0,.8)';c.shadowBlur=5;c.shadowOffsetY=4;c.strokeStyle='#f0563c';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(x0,y);c.lineTo(X,y);c.stroke();c.restore();const d=x1>x0?1:-1;fill(c,[[[x0-d*2,y],[x0+d*30,y-15],[x0+d*30,y+15]]],'#f0563c');fill(c,[[[x0+d*2,y-1.5],[x0+d*28,y-13],[x0+d*28,y-10]]],'rgba(255,220,200,.7)')},{});
{const ab=at('b2','about')-.1,th=at('b2','three')-.12,ex=at('b2','extracted'),wr=at('b2','were');g2.add(lvl(506,84,FL-U,ab),lvl(572,994,FL-U*3.38,th));
 // the view keeps sinking and finds the shelf
 g2.show(T2-.5);g2.set(-1,{y:1010}).to(T2-.45,{y:0},.72,'soft');const d2=T2-.45;col.to(d2,{y:'-=1050'},.55,'in');wheel.to(d2,{y:'-=700'},.55,'in');dusk1.to(d2,{y:'-=500'},.55,'in');for(const n of[col,wheel,dusk1,pool,fg1,fg1b])n.t1=T2+.25;S.sfx(d2+.05,'whoosh',.7);
 signG.set(-1,{rot:5}).to(T2-.1,{rot:0},1.5,'spring');signG.sway({rot:.7,period:3.4});
 const gr=at('b2','graduate')-.05;signG.to(gr,{s:1.05},.14,'out').to(gr+.14,{s:1},.4,'spring');
 big.sway({rot:1.6,period:2.3});big.from(at('b2','posterior')-.3,{y:'-=760'},.62,'soft');S.sfx(at('b2','posterior')-.1,'slide',.6);
 const cr=at('b2','crowned');bC.from(cr-.2,{y:'-=520'},.3,'in').to(cr+.1,{y:-8},.09,'out').to(cr+.19,{y:0},.25,'spring');big.to(cr+.1,{y:'+=16'},.08,'out').to(cr+.18,{y:'-=16'},.5,'spring');S.sfx(cr+.08,'thud',.6);
 const fo=at('b2','four');plB.to(fo-.05,{s:1.09},.14,'out').to(fo+.5,{s:1},.45,'spring');
 {const a=at('b2','after')-.1,m=at('b2','months');pm4.forEach((p,i)=>{const t=lerp(a,m-.1,i/3);p.from(t,{y:'-=620',rot:'+=8'},.24,'in');p.to(t+.24,{sy:.86},.05,'out').to(t+.29,{sy:1},.25,'spring');p.t0=t;S.sfx(t+.22,'flip',.5);p.to(ex-.02+i*.03,{x:'+=560',rot:'+=16',y:'-=60'},.3,'in');p.t1=ex+.4})}
 // pulled, and the jars fill
 big.to(ex-.24,{y:'+=26'},.16,'sine').to(ex-.08,{y:'-=1000'},.34,'in');big.t1=ex+.28;S.sfx(ex-.06,'tear',.6);
 const rain=(J,t0,t1)=>J.teeth.forEach((m,i)=>{const t=lerp(t0,t1,i/Math.max(1,J.teeth.length-1)),y=m.get('y',0),q=rng(i+7),r0=(q()-.5)*320;m.from(t,{y:440,rot:'+='+r0},.26,'in');m.to(t+.26,{y:y-10-q()*12},.09,'out').to(t+.35,{y},.13,'in');if(i%3===0)S.sfx(t+.25,'tap',.28)});
 rain(jA,ex-.02,ex+.62);rain(jB,ex+.02,th-.32);
 sF.to(th-.16,{flip:90},.13,'in');sF.t1=th-.03;sB.t0=th-.03;sB.set(-1,{flip:-90}).to(th-.03,{flip:0},.3,'back');signG.to(th-.04,{rot:-3.4,s:1.06},.12,'out').to(th+.08,{rot:0,s:1},1,'spring');S.sfx(th-.1,'flip',.7);S.sfx(th+.02,'thud',.8);
 S.cam.to(at('b2','rate')-.5,{s:1.035,x:6,y:-8},1.1,'sine')}

// ---------- b3: the archive. A tunnel of shelves; two bundles of claims, 1 to 1.14, either side of the line at day 60 ----------
const T3=B.b3.t0,VX=540,VY=806,U3=360,DK=1196; // vanishing point, height of one unit, top of the desk
const g3=S.group({order:5});
const FILES=['#f0e2bd','#d99b3a','#b9533a','#8fb09a','#5b8299','#cfa66c','#f6ecd2','#7d5a78','#e0bd6e'];
const bayOut=(c,sd=1)=>{const IN=300,W=700,r=rng(sd);
 for(const d of[-1,1]){c.save();c.scale(d,1);
  plank(c,G.rect(IN,-780,W-IN,1250),'#2c6b68','#12393f',sd*3+d,{lift:0,g:.2});
  for(let j=0;j<9;j++){const y=-620+j*121;hole(c,G.rect(IN+42,y,W-IN-50,107),{color:'#0a2326',to:'#061416',depth:12,rough:.3,lip:'rgba(150,220,206,.35)',paint:q=>{let x=IN+46;while(x<W-14){const w=13+r()*22,h=76+r()*24,k=FILES[Math.floor(r()*FILES.length)],lean=r()<.1?.12:0,y1=y+108;if(r()<.06){x+=22+r()*30;continue}
     q.save();q.translate(x+w/2,y1);q.rotate(lean);cut(q,G.rrect(-w/2,-h,w-1.4,h,1.6),{color:mix(k,'#fff2d0',.12),to:mix(k,'#1a1410',.42),lift:3,rough:.4,rim:.9,tex:.4,paint:z=>{z.fillStyle='rgba(255,250,230,.85)';if(w>17&&r()>.35){z.fillRect(-w/2+3,-h+13,w-7.4,17);z.fillStyle='rgba(60,40,24,.6)';z.fillRect(-w/2+5,-h+18,w-12,1.6);z.fillRect(-w/2+5,-h+23,w-15,1.6)}else{z.fillStyle='rgba(20,10,6,.3)';z.fillRect(-w/2,-h+15,w,2);z.fillRect(-w/2,-h+20,w,2)}}});q.restore();x+=w}
     q.fillStyle=lin(q,0,y,0,y+42,'rgba(2,12,14,.72)','rgba(2,12,14,0)');q.fillRect(IN,y,W-IN,42)}});
   cut(c,G.rect(IN+34,y+107,W-IN-34,10),{color:'#4f9a90',to:'#1f5555',lift:5,rough:.4,rim:1})}
  // the end panel that faces the aisle, with its number plate
  cut(c,G.rect(IN-8,-780,46,1252),{color:'#4a998f',to:'#1b4b4d',lift:9,rough:.4,rim:1.6});cut(c,G.rect(IN+3,-600,24,1040),{color:'#2f7470',to:'#14393d',lift:0,rim:.8});gild(c,G.rect(IN-8,-780,3.2,1252),{color:'#ffd98a',to:'#a96f22',lift:0,w:.4});
  cut(c,G.rect(IN-16,440,W-IN+16,34),{color:'#256260',to:'#0e2f34',lift:8,rim:1.4});c.restore()}
 // arch
 const A='M-700 -780 L700 -780 L700 -500 L304 -500 C250 -566 120 -598 0 -598 C-120 -598 -250 -566 -304 -500 L-700 -500Z';plank(c,A,'#3a857e','#174347',sd+20,{lift:14,g:.16});gild(c,G.strip([[-306,-498],[-250,-560],[-122,-596],[0,-603],[122,-596],[250,-560],[306,-498]],7),{color:'#ffdc90',to:'#b07626',lift:3,w:.7});
 // lamp
 lines(c,[[[0,-600],[0,-520]]],{color:'#1c1008',w:5,a:1});gild(c,'M-62 -452 C-54 -498 -24 -522 0 -524 C24 -522 54 -498 62 -452Z',{color:'#e6b04a',to:'#7a4614',lift:6});cut(c,G.ellipse(0,-452,62,10),{color:'#fff6cf',to:'#ffd98a',lift:0,rim:0,tex:0});glow(c,0,-440,250,'255,214,130',.55,.9)};
// the far end, and the floor
g3.add(free([-120,430,1200,1460],c=>{c.fillStyle=rad(c,VX,VY,40,820,'#e9b765',[.12,'#9b7a48'],[.3,'#2c5a58'],[1,'#0a2228']);c.fillRect(-120,430,1320,1030);
 // boards run to the vanishing point
 for(let i=-16;i<16;i++){const a=x=>VX+(x)*1,x0=i*62,x1=(i+1)*62;fill(c,[[[VX+x0*.16,VY+66],[VX+x1*.16,VY+66],[VX+x1*2.6,1470],[VX+x0*2.6,1470]]],mix(i%2?'#9a6b3a':'#87592e','#3a2414',Math.min(1,Math.abs(i)/9)))}lines(c,[...Array(33)].map((_,i)=>[[VX+(i-16)*62*.16,VY+66],[VX+(i-16)*62*2.6,1470]]),{color:'#2a1408',w:2.4,a:.6});
 c.fillStyle=lin(c,0,VY+60,0,1300,'rgba(255,214,130,.65)','rgba(20,12,6,.55)');c.fillRect(-120,VY+66,1320,700);
 // doorway of light, and somebody on the way out with a file: that is the scale of the place
 const D='M478 872 L478 742 C478 700 506 676 540 676 C574 676 602 700 602 742 L602 872Z';hole(c,D,{color:'#fffbe8',to:'#ffe3a0',depth:3,lip:'rgba(255,240,200,.9)',tex:.1});glow(c,540,790,330,'255,222,140',.75)},{shadow:0,lift:0,z:-600,res:.8,tex:.25}));
const bay0=free([-706,-790,706,480],c=>bayOut(c),{res:1,lift:20,tex:.12});bay0.t1=-1e8;
const BS=[.2,.27,.37,.51,.7,.97],bays=BS.map((s,i)=>{const n=twin(bay0,{x:VX,y:VY,s,z:-520+i*80,lift:26*s});n.set(-1,{shade:[0,0,.02,.06,.13,.24][i]});return n});
const beam=S.glow({x:540,y:800,r:330,color:'#ffd27a',a:.42,z:-300}),who=free([-60,-200,60,14],c=>{cut(c,'M-9 -178 C-9 -190 9 -190 9 -178 C10 -168 6 -160 4 -157 L6 -152 C20 -149 25 -140 26 -126 L30 -84 L22 -82 L19 -110 L20 -66 L16 -64 L14 0 L4 0 L1 -52 L-5 0 L-15 0 L-13 -64 L-18 -66 L-16 -112 L-20 -92 L-40 -90 L-40 -98 L-26 -102 L-24 -130 C-22 -144 -18 -149 -5 -152 L-4 -157 C-7 -161 -10 -168 -9 -178Z',{color:'#3a2a22',to:'#17100e',lift:0,rim:.6});cut(c,'M-50 -118 L-26 -121 L-23 -88 L-47 -86Z',{color:'#f2dfae',to:'#c99b52',lift:3,rim:1})},{x:592,y:VY+118,s:.62,z:-440,lift:4,res:1.6,tex:.1});
g3.add(...bays.slice(0,2),who,...bays.slice(2,4),beam,...bays.slice(4));
// the desk
const desk3=S.group({});
desk3.add(free([-130,1140,1210,1470],c=>{plank(c,G.rect(-130,1150,1340,60),'#c68a4c','#7f4d25',71,{lift:0,step:6,paint:q=>{q.fillStyle=lin(q,0,1150,0,1172,'rgba(14,6,0,.7)','rgba(14,6,0,0)');q.fillRect(-130,1150,1340,30)}});plank(c,G.rect(-130,1208,1340,96),'#7b4a25','#43250f',73,{lift:10});cut(c,G.rect(-130,1206,1340,6),{color:'#eab574',to:'#b27a40',lift:2,rough:.4});plank(c,G.rect(-130,1300,1340,180),'#241309','#0b0502',75,{lift:0,paint:q=>{q.fillStyle=lin(q,0,1300,0,1336,'rgba(0,0,0,.75)','rgba(0,0,0,.1)');q.fillRect(-130,1300,1340,180)}})},{lift:18,res:.95,tex:.15}));
// one unit of claims: paper edges, card folders, a ribbon and a hanging name
const PAGE=['#fffaec','#f7ecd0','#fdf5df','#efe0ba'],bundle=(c,h,sd)=>{const r=rng(sd);let y=0;while(y>-h+.5){const fold=r()<.17,th=Math.min(h+y,fold?5+r()*2:4+r()*9),w=300+r()*18,x=-w/2+(r()-.5)*10,k=fold?['#d99b3a','#8fb09a','#5b8299','#cfa66c'][Math.floor(r()*4)]:PAGE[Math.floor(r()*4)];
  if(fold&&r()>.3){const tx=x+30+r()*200;cut(c,G.rrect(tx,y-th-5,44,th+5,3),{color:k,to:mix(k,'#3a2410',.3),lift:2,rim:.8})}
  card(c,G.rect(x,y-th,w,th+.6),{color:k,to:mix(k,'#7a5424',fold?.35:.24),lift:1.6,rough:.5,w:.7,lo:.45});if(!fold)for(let q=1;q<th-1;q+=2.1)lines(c,[[[x+2,y-q],[x+w-2-r()*6,y-q-.3]]],{color:'#6d4a20',w:.7,a:.34});y-=th}
 c.fillStyle=lin(c,-160,0,160,0,'rgba(255,240,200,.18)',[.3,'rgba(255,240,200,0)'],[.7,'rgba(30,16,4,.1)'],[1,'rgba(30,16,4,.42)']);c.globalCompositeOperation='source-atop';c.fillRect(-190,-h-10,380,h+20);c.globalCompositeOperation='source-over'};
const claims=(x,sd,name)=>{const g=S.group({x,y:DK,px:0,py:0});g.add(free([-178,-U3-12,178,6],c=>{bundle(c,U3,sd);for(const X of[-104,104])cut(c,G.rect(X-9,-U3-2,18,U3+3),{color:'#e8d3a0',to:'#b08a4c',lift:3,rough:.4,rim:1,tex:.5})},{lift:20,res:1.25,tex:.1}));
 g.add(free([-168,-46,168,46],c=>{card(c,'M-150 -36 L150 -36 L162 0 L150 36 L-150 36 L-162 0Z',{color:'#fffdf4',to:'#eddcae',lift:0,w:1.4});for(const X of[-146,146]){hole(c,G.ellipse(X,0,5),{color:'#7a5a2c',depth:3})}lines(c,[[[-140,-29],[140,-29]],[[-140,29],[140,29]]],{color:'#b98a3e',w:1.6,a:.8});ink(c,name,0,13,37,{color:'#221509'})},{x:0,y:-U3*.42,lift:11,res:1.4,tex:.1}));return g};
const cL=claims(208,31,'Within 60 days'),cR=claims(872,32,'After 60 days'),EX=U3*.14;
const extra=free([-172,-EX-12,172,6],c=>{const r=rng(9);let y=0;for(let i=0;i<7;i++){const th=EX/7,w=304+r()*14,x=-w/2+(r()-.5)*12;if(i%3===1)cut(c,G.rrect(x+40+i*22,y-th-6,48,th+6,3),{color:'#f0785a',to:'#b83a22',lift:2,rim:.8});gild(c,G.rect(x,y-th,w,th+.5),{color:i%2?'#ec6848':'#d8492f',to:i%2?'#c2402a':'#a93320',lift:2,sc:'50,8,0',hc:'255,214,190',lc:'90,14,4',w:.9,rough:.5,tex:.25});y-=th}},{x:872,y:DK-U3,lift:14,res:1.3,tex:.1});
// the rule on the desk: the clock starts at the core
const RX=d=>540+(d-60)*6.25,rule3=free([90,1212,990,1294],c=>{brass(c,G.rrect(100,1218,880,66,8),{color:'#ffe395',to:'#b67a24',lift:0,w:1.8,paint:q=>{foil(q,90,1210,900,90,{angle:-20,a:.5});for(let d=0;d<=120;d+=5)lines(q,[[[RX(d),1219],[RX(d),1219+(d%30?d%10?9:14:22)]]],{color:'#3f2206',w:d%30?2:3.4,a:.85})}});for(const[d,s]of[[0,'Core'],[30,'30'],[60,'60 days'],[90,'90'],[120,'120']])ink(c,s,d===60?RX(60):RX(d),1275,35,{color:'#3a1d04',press:.5})},{lift:8,res:1.3,tex:.15});
desk3.add(rule3,cL,cR,extra);
// the cut-off: a red plumb line
const plumb=S.group({x:540,y:0}),bob=free([-26,-40,26,64],c=>{gild(c,'M-13 -34 L13 -34 L18 -12 C22 8 12 30 0 56 C-12 30 -22 8 -18 -12Z',{color:'#ff8a66',to:'#a82a16',lift:0,sc:'50,8,0',hc:'255,230,214',lc:'90,14,4'});brass(c,G.rrect(-15,-20,30,7,3),{lift:2,w:.6});cut(c,G.strip([[-8,-8],[-9,6],[-4,24]],t=>5*Math.sin(Math.PI*t)),{color:'#fff3ea',lift:0,rim:0,a:.85,tex:0})},{x:0,y:1150,lift:12,res:1.5,tex:.05});
plumb.add(S.dyn(c=>{c.save();c.shadowColor='rgba(20,4,0,.7)';c.shadowBlur=6;c.shadowOffsetX=6;c.shadowOffsetY=3;c.strokeStyle='#e8492e';c.lineWidth=6;c.beginPath();c.moveTo(0,300);c.lineTo(0,1118);c.stroke();c.restore();c.strokeStyle='rgba(255,206,180,.8)';c.lineWidth=1.6;c.beginPath();c.moveTo(-1.6,300);c.lineTo(-1.6,1118);c.stroke()},{}),bob);
// the sign over the aisle
const sign3=S.group({x:540,y:660,px:0,py:-190}),chain3=S.dyn(c=>{for(const x of[-180,180])for(let i=0;i<9;i++){const y=-250+i*17;c.save();c.translate(x,y);c.strokeStyle='#6b3f10';c.lineWidth=5;c.beginPath();c.ellipse(0,0,i%2?2.4:6,10,0,0,7);c.stroke();c.strokeStyle='#f3c55c';c.lineWidth=2.2;c.beginPath();c.ellipse(-.7,-.9,i%2?2.4:6,10,0,0,7);c.stroke();c.restore()}},{});
const s3F=board(c=>{goldType(c,'160,040',0,20,110,{ls:-3});ink(c,'insured teeth',0,78,44,{color:'#d6f0e4',press:0})},'#14494a','#08262b'),s3B=board(c=>{goldType(c,'1.14×',0,34,158,{ls:-4});ink(c,'Any failure',0,82,43,{color:'#d6f0e4',press:0})},'#14494a','#08262b');sign3.add(chain3,s3B,s3F);
// the level of the first bundle, carried across
const same=S.dyn((c,t)=>{const u=E.out(clamp((t-at('b3','failure')+.05)/.45));if(u<=0)return;const y=DK-U3-1,x1=lerp(366,712,u);c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=5;c.shadowOffsetY=4;c.strokeStyle='#ffe9b0';c.lineWidth=4.5;c.setLineDash([15,9]);c.beginPath();c.moveTo(366,y);c.lineTo(x1,y);c.stroke();c.restore()},{});
g3.add(desk3,same,plumb,sign3);
const near3=free([-706,-790,706,480],c=>{bayOut(c,4);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(2,14,18,.8)';c.fillRect(-720,-800,1440,1300)},{x:VX,y:VY,s:1.86,blur:7,res:.4,z:70,lift:40,tex:.1});g3.add(near3);
{const fr=at('b3','far'),ins=at('b3','insurance'),dw=at('b3','drew'),ea=at('b3','earlier'),pa=at('b3','Past'),fl=at('b3','failure'),on=at('b3','only'),n14=at('b3','14');
 // from the cabinet we slide next door
 const w=T3-.4;g3.show(w-.02);g3.set(-1,{x:1190}).to(w,{x:0},.55,'io');g2.to(w,{x:-1190},.55,'io');g2.t1=w+.6;S.cam.to(w,{s:1,x:0,y:0},.5,'io');S.sfx(w+.05,'whoosh',.7);
 // and walk down the aisle
 bays.forEach((n,i)=>{n.set(-1,{s:BS[i]*.7}).to(w+.1,{s:BS[i]},ins-w+.6,'soft')});near3.set(-1,{s:1.3}).to(w+.1,{s:1.9},ins-w+.5,'soft').to(ins+.8,{s:1.97},8,'sine');who.to(fr,{y:VY+104,s:.55,x:586},3.2,'sine');
 sign3.set(-1,{s:.5,y:720}).to(w+.1,{s:.96,y:656},ins-w+.3,'soft');sign3.sway({rot:.6,period:3.6});
 desk3.set(-1,{y:520}).to(ins-.15,{y:0},.62,'soft');desk3.t0=ins-.2;S.sfx(ins,'slide',.6);S.sfx(ins+.3,'thud',.5);cR.set(-1,{x:872+520});
 // the line: it comes in past ninety and settles on sixty
 plumb.t0=dw-.3;plumb.set(-1,{x:RX(124),y:-900}).to(dw-.3,{y:0},.42,'soft').to(ea-.3,{x:540},.62,'back');plumb.sway({rot:.25,period:2.2});plumb.px=0;plumb.py=300;S.sfx(dw,'slide',.5);S.sfx(ea+.28,'tick',.9);
 bob.to(ea-.3,{rot:-16},.2,'out').to(ea-.05,{rot:0},.9,'spring');
 rule3.to(ea+.2,{y:'+=3'},.07,'out').to(ea+.27,{y:'-=3'},.3,'spring');
 cR.to(pa-.1,{x:872},.46,'soft');S.sfx(pa+.2,'thud',.6);
 // fourteen percent: one thin layer
 extra.t0=n14-.34;extra.set(-1,{x:872+420,rot:4,y:DK-U3-40}).to(n14-.34,{x:872,rot:0,y:DK-U3-14},.34,'out').to(n14,{y:DK-U3},.1,'in');cR.to(n14+.1,{sy:.985},.06,'out').to(n14+.16,{sy:1},.3,'spring');extra.to(n14+.1,{y:'+=5'},.06,'out').to(n14+.16,{y:'-=5'},.3,'spring');S.sfx(n14+.08,'thud',.8);
 const f=n14-.18;s3F.to(f,{flip:90},.13,'in');s3F.t1=f+.13;s3B.t0=f+.13;s3B.set(-1,{flip:-90}).to(f+.13,{flip:0},.3,'back');sign3.to(f+.13,{s:1.02},.1,'out').to(f+.24,{s:.96},.6,'spring');S.sfx(f+.05,'flip',.7);
 extra.to(at('b3','higher')-.05,{s:1.03},.16,'sine').to(at('b3','higher')+.11,{s:1},.3,'sine')}

// ---------- b4: the gorge. A bridge of days; only the teeth that reach the crowned gate are counted ----------
const T4=B.b4.t0,g4=S.group({order:9});S.nodes=S.nodes.filter(n=>n!==g4);
// natural crown for a tooth that still waits: enamel in sheets, a white temporary filling in the middle
const bareTop=c=>{gild(c,CRN,{color:'#fffaf0',to:'#dcc9a2',lift:0,sc:'60,34,10',hc:'255,255,250',lc:'130,96,50',lo:.5,w:4,tex:.2,paint:q=>{LOBES.forEach((p,i)=>{const L=G.smooth(p),cx=[-136,4,126][i],cy=[-272,-276,-266][i];[[0,'#f7ecd6'],[.24,'#fdf6e8'],[.5,'#fffdf8']].forEach(([t,v],j)=>gild(q,L.map(o=>o.map(([x,y])=>[lerp(x,cx,t),lerp(y,cy,t*(y>cy?1:.8))])),{color:v,to:mix(v,'#d2b684',.5-j*.1),lift:j?5:8,sc:'84,54,20',sa:.5,hc:'255,255,252',lc:'150,112,60',lo:.35,w:2.4,tex:.1}))});
  gild(q,'M-62 -330 L74 -330 L62 -214 C30 -198 -24 -198 -50 -214Z',{color:'#ffffff',to:'#c7d6e8',lift:8,sc:'40,40,60',sa:.55,hc:'255,255,255',lc:'90,110,140',lo:.5,w:3,tex:.15})}})};
const KB=.46,bareN=free(specBox(KB),c=>{c.save();c.scale(KB,KB);rootOut(c);bareTop(c);c.restore()},{res:1.3,tex:.05,lift:9}),goldN=free(specBox(KB),c=>specimen(c,KB),{res:1.3,tex:.05,lift:9});for(const n of[bareN,goldN])n.t1=-1e8;
const walker=(o)=>twin(bareN,{px:0,py:330*KB,...o}); // it stands on its root tips
// layered rock: sheets from the bottom up, each a little different in reach
const ROCK=['#d9804b','#b2523a','#edb67a','#c8683f','#8f3d34','#e39a5e','#f3d09c','#a54a37','#cf7443','#7d3431'],rock=(c,side,edge,y0,y1,sd,{dark=0,cool=0}={})=>{const r=rng(sd),rows=[];for(let y=y0,i=0;y<y1;i++){const h=24+r()*52;rows.push([y,h,i,(r()-.5)*44]);y+=h}
 for(const[y,h,i,j]of rows.reverse()){const f=noise1(sd+i*3),g=noise1(sd*5+i),far=side<0?-160:1240,ex=edge(y)+j*side*-1,p=[],k=mix(mix(ROCK[(i+sd)%ROCK.length],'#1a1030',dark+clamp((y-y0)/(y1-y0))*.42),'#4a6aa0',cool);
  for(let q=0;q<=14;q++){const x=lerp(far,ex,q/14);p.push([x,y+f(q*.9)*7])}for(let q=1;q<=5;q++)p.push([ex+g(q*.8)*13*-side,y+(h+20)*q/5]);p.push([far,y+h+34]);
  cut(c,[p],{color:mix(k,'#fff0d0',.1),to:mix(k,'#1a0a18',.34),lift:7,rough:1.5,rim:1.4,seed:sd+i,tex:.5,paint:q=>{const L=[];for(let n=0;n<7;n++){const x=lerp(far,ex,r()),yy=y+8+r()*h*.7;L.push([[x,yy],[x+30+r()*90,yy+(r()-.5)*5]])}lines(q,L,{color:'#2a0f14',w:1.7,a:.34});for(let n=0;n<16;n++){const x=lerp(ex,far,r()*.62),yy=y+4+r()*h;q.fillStyle=r()>.5?'rgba(255,236,200,.4)':'rgba(40,12,16,.35)';q.beginPath();q.ellipse(x,yy,1+r()*3,1+r()*1.6,0,0,7);q.fill()}}})}};
g4.add(free([-160,430,1240,1480],c=>{c.fillStyle=lin(c,0,460,0,1100,'#f3a765',[.25,'#ffd39a'],[.55,'#ffe9c4'],[1,'#a9b9d6']);c.fillRect(-160,430,1400,1050);
  // sun, cut in rings
  [[168,'#ffdfa0'],[128,'#ffe9b8'],[88,'#fff4d6'],[50,'#ffffff']].forEach(([R,k])=>cut(c,G.ellipse(486,730,R),{color:k,lift:3,rough:.8,a:.92,rim:.8}));glow(c,486,730,420,'255,230,170',.5);
  // clouds
  const r=rng(5);for(const[x,y,w]of[[120,600,230],[690,586,280],[340,660,150],[900,690,200]])cut(c,G.smooth([[x-w/2,y+16],[x-w*.36,y-6],[x-w*.18,y-10],[x-w*.02,y-30],[x+w*.18,y-18],[x+w*.36,y-12],[x+w/2,y+14],[x+w*.2,y+20],[x-w*.2,y+19]]),{color:'#fffaf0',to:'#f7cf9e',lift:5,rough:.9,rim:1});
  // far table mountains
  const mesa=(pts,A,Z,sd)=>{const f=noise1(sd),p=[[-160,1480]];for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]];for(let q=0;q<8;q++)p.push([lerp(a[0],b[0],q/8),lerp(a[1],b[1],q/8)+f(i*3+q)*7])}p.push([1240,pts[pts.length-1][1]],[1240,1480]);cut(c,[p],{color:A,to:Z,lift:9,rough:1.2,rim:1.5,paint:q=>{for(let i=0;i<5;i++)cut(q,[p.map(([x,y])=>[x,y+34+i*30+f(x/90+i)*9])],{color:mix(A,Z,(i+1)/6),to:Z,lift:3,rough:1,rim:.7})}})};
  mesa([[-160,820],[70,815],[96,760],[260,752],[282,842],[430,852],[610,846],[634,770],[720,764],[742,700],[940,690],[968,800],[1240,806]],'#b9a7c4','#8fa0cc',3);
  mesa([[-160,860],[180,850],[206,912],[390,930],[560,926],[586,866],[690,860],[1240,872]],'#8f88b8','#5c78b4',4);
  mesa([[-160,980],[260,990],[300,1040],[520,1066],[700,1040],[730,980],[1240,970]],'#5d74ac','#34528f',7);
  c.fillStyle=lin(c,0,900,0,1420,'rgba(22,34,86,0)',[.5,'rgba(16,24,66,.62)'],[1,'rgba(8,10,34,.95)']);c.fillRect(-160,900,1400,580)},{shadow:0,lift:0,z:-380,res:.85,tex:.3}));
const cliffL=free([-170,900,330,1480],c=>rock(c,-1,y=>190-(y-930)*.12+Math.sin(y/60)*10,992,1450,3,{dark:.2}),{lift:22,res:.95,tex:.1,z:-20}),cliffR=free([690,900,1250,1480],c=>rock(c,1,y=>786+(y-930)*.1+Math.sin(y/50)*12,992,1450,8,{dark:.02}),{lift:22,res:.95,tex:.1,z:-20});
const inner4=free([100,1030,980,1480],c=>{rock(c,-1,y=>196+(y-1040)*.44+Math.sin(y/22)*9,1064,1450,6,{dark:.42,cool:.5});rock(c,1,y=>800-(y-1040)*.4+Math.sin(y/26)*9,1050,1450,9,{dark:.36,cool:.46});
  c.globalCompositeOperation='source-atop';c.fillStyle=lin(c,0,1040,0,1330,'rgba(150,176,232,.36)',[.5,'rgba(60,84,160,.2)'],[1,'rgba(10,12,40,.6)']);c.fillRect(100,1030,880,450);c.globalCompositeOperation='source-over'},{lift:14,res:.85,tex:.1,z:-60});
const pines=free([-20,850,170,1010],c=>{for(const[x,h,w]of[[30,132,52],[84,96,42],[128,70,32]]){cut(c,G.rect(x-3,992-14,6,20),{color:'#4a2a16',lift:0});for(let i=0;i<5;i++){const y=992-12-i*h*.19,k=w*(1-i*.17);cut(c,[[[x-k/2,y],[x-k*.2,y-h*.17],[x,y-h*.3],[x+k*.2,y-h*.17],[x+k/2,y],[x+k*.2,y+4],[x,y-2],[x-k*.2,y+4]]],{color:mix('#5f8a5c','#203c38',.5-i*.1),to:'#1c3a34',lift:4,rough:1.2,rim:1.1})}}},{lift:8,res:1.2,tex:.15});
const birds=S.dyn((c,t)=>{for(let i=0;i<5;i++){const x=((t-B.b4.t0)*26+i*64+300)%1300-60,y=690+i*17-Math.sin(i*2)*20,f=Math.sin(t*7+i)*7;c.save();c.translate(x,y);c.strokeStyle='#3b2a44';c.lineWidth=3.6-i*.3;c.lineCap='round';c.beginPath();c.moveTo(-13,-4-f*.6);c.quadraticCurveTo(-6,-9-f,0,0);c.quadraticCurveTo(6,-9-f,13,-4-f*.6);c.stroke();c.restore()}},{});
// the ravine floor, where nobody looks
const floor4=free([230,1190,850,1480],c=>rock(c,1,y=>240,1306,1440,5,{dark:.5,cool:.25}),{lift:6,res:.8,tex:.1});
// the bridge: day pages for planks, three of them gone
const DX=i=>196+i*66,DY=x=>1002+30*Math.sin(Math.PI*clamp((x-190)/600)),GONE=[2,4,6];
const deckB=free([140,830,830,1130],c=>{const rope=(dy,w)=>lines(c,[[...Array(31)].map((_,i)=>{const x=178+i*20.6;return[x,DY(x)+dy+Math.abs(Math.sin(i/30*Math.PI))*8]})],{color:'#f0d9a8',w,a:1,emboss:.5});
  lines(c,[...Array(9)].map((_,i)=>[[DX(i)+8,DY(DX(i))-112],[DX(i)+8,DY(DX(i))-14]]),{color:'#d8b67c',w:3.4,a:.9});rope(-116,7);
  for(const x of[172,800])cut(c,`M${x-13} ${DY(x)-150} L${x+13} ${DY(x)-150} L${x+15} ${DY(x)+30} L${x-15} ${DY(x)+30}Z`,{color:'#a5642f',to:'#5a3216',lift:6,rough:1,paint:q=>grainOf(q,x-16,DY(x)-152,34,190,5,.5,3)});
  rope(26,8);
  for(let i=0;i<9;i++){const x=DX(i),y=DY(x+30);if(GONE.includes(i)){for(const[a,b]of[[x-2,7],[x+52,9]])cut(c,[[[a,y+16],[a+b,y+16],[a+b+3,y+4],[a+b-3,y-6],[a+7,y-20],[a+4,y-20]]],{color:'#f7ecd0',to:'#cdb27c',lift:4,rough:1.6});continue}
   cut(c,[[[x,y+16],[x+61,y+16],[x+61,y+29],[x,y+29]]],{color:'#cdb586',to:'#8d6d3e',lift:9,rough:.7});
   card(c,[[[x,y+16],[x+61,y+16],[x+71,y-22],[x+10,y-22]]],{lift:3,paint:q=>{fill(q,[[[x+6,y-10],[x+68,y-10],[x+72,y-24],[x+9,y-24]]],'#cf4a33')}});c.save();c.transform(1,0,-.26,.66,x+33,y+13);ink(c,String(i+1),0,0,40,{color:'#2a2032',press:0});c.restore()}},{lift:14,res:1.3,tex:.12});
const deckF=free([140,910,830,1150],c=>{lines(c,[...Array(9)].map((_,i)=>[[DX(i)-3,DY(DX(i))-76],[DX(i)-3,DY(DX(i))+26]]),{color:'#e9cc92',w:4,a:1});lines(c,[[...Array(31)].map((_,i)=>{const x=170+i*21;return[x,DY(x)-78+Math.abs(Math.sin(i/30*Math.PI))*7]})],{color:'#fff0c8',w:8,a:1,emboss:.5});for(let i=0;i<30;i++){const x=176+i*21.4,y=DY(x)-78;c.strokeStyle='rgba(120,80,30,.55)';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y+4);c.lineTo(x+6,y-3);c.stroke()}},{lift:10,res:1.2,tex:.1});
// the gate: a crowned molar, big as a house; the way through is its furcation
const GK=.6,GXY=[916,1016],gateB=free([-150,-260,150,260],c=>{c.save();c.scale(GK,GK);fill(c,'M-100 330 L-70 60 L60 60 L110 330Z','#2a1220');c.fillStyle=lin(c,0,60,0,340,'rgba(20,6,20,.2)','rgba(255,196,110,.55)');path(c,'M-100 330 L-70 60 L60 60 L110 330Z');c.fill();c.restore()},{x:GXY[0],y:GXY[1]-338*GK,shadow:0,lift:0,res:1}),
 gateF=free(specBox(GK),c=>{specimen(c,GK);// a door frame of brass around the way through
  brass(c,G.strip([[-88,214],[-52,120],[-34,52],[-16,36],[2,33],[20,36],[38,52],[60,122],[70,214]].map(([x,y])=>[x*.92,y]),6),{lift:3,w:.8})},{x:GXY[0],y:GXY[1]-338*GK,res:1.5,lift:20,tex:.05}),
 gateN=free([-118,-38,118,38],c=>{brass(c,G.rrect(-106,-32,212,64,8),{lift:0,w:1.4});card(c,G.rrect(-97,-24,194,48,4),{lift:0});ink(c,'Counted',0,14,41,{color:'#221509'})},{x:GXY[0],y:GXY[1]-338*GK-66,rot:-1.5,lift:9,res:1.5,tex:.1});
// the fallen
const PILE=[[432,1322,80],[474,1340,-64],[526,1316,104],[578,1342,-100],[622,1326,58],[650,1340,-76],[448,1284,-20],[506,1278,150],[560,1290,30],[610,1284,-140]];
const pile4=PILE.map(([x,y,rot],i)=>{const n=twin(bareN,{x,y,rot,s:.4,px:0,py:0,lift:7});n.set(-1,{shade:.62});return n}),low=S.glow({x:540,y:1290,r:330,color:'#ffd28a',a:0});
const tagN=S.group({x:540,y:1226,px:0,py:44});tagN.add(free([-150,-50,150,64],c=>{lines(c,[[[-2,20],[2,62]]],{color:'#6e451e',w:9,a:1});card(c,G.rrect(-138,-36,276,72,7),{lift:4,color:'#fffdf5',to:'#ecd9aa',w:1.6});lines(c,[[...G.rrect(-131,-29,262,58,4)[0],[-131,-25]]],{color:V,w:2.2,a:.8});ink(c,'Not counted',0,14,43,{color:'#a52d1a'})},{lift:12,res:1.4,tex:.12}));
// on the way
const wk=[[8,.0],[5],[3],[1],[-1.2],[-2.3]].map(([c0])=>{const x=c0<0?196+c0*62:DX(c0)+34;return walker({x,y:(c0<0?994:DY(x)+3)-330*KB,s:.42})});
const goldW=[0,1].map(()=>{const n=twin(goldN,{px:0,py:330*KB,s:.42});return n});
// the sign from next door, and what it leaves out
const sign4=S.group({x:258,y:744,s:.92,px:0,py:-260});sign4.add(S.dyn(c=>{for(const x of[-180,180])for(let i=0;i<26;i++){const y=-250+i*17;if(y>-100&&y<112||y>150)continue;c.save();c.translate(x,y);c.strokeStyle='#6b3f10';c.lineWidth=5;c.beginPath();c.ellipse(0,0,i%2?2.4:6,10,0,0,7);c.stroke();c.strokeStyle='#f3c55c';c.lineWidth=2.2;c.beginPath();c.ellipse(-.7,-.9,i%2?2.4:6,10,0,0,7);c.stroke();c.restore()}},{}),twin(s3B,{px:0,py:0}),free([-212,-44,212,44],c=>{card(c,G.rrect(-200,-34,400,68,8),{lift:0,color:'#fffdf5',to:'#ecd9aa',w:1.6});ink(c,'Could be bigger',0,15,46,{color:'#221509'})},{y:178,lift:12,res:1.3,tex:.1}));
const arrow=(up)=>free([-90,-130,90,130],c=>{const s=sh('M0 -118 L82 -20 L38 -26 L42 112 L-42 112 L-38 -26 L-82 -20Z').map(p=>p.map(([x,y])=>[x,up?y:-y]));gild(c,s,{color:'#ff7a55',to:'#b8301a',lift:0,sc:'50,8,0',hc:'255,224,200',lc:'90,14,4',w:2.4,tex:.3,paint:q=>{for(const[d,A,Z]of[[14,'#f9684a','#c63a22'],[28,'#ff8f6c','#dd5034']])gild(q,[T.G.offset(s,-d)[0]].filter(Boolean),{color:A,to:Z,lift:5,sc:'60,10,0',hc:'255,232,214',lc:'110,20,6',w:1.6,tex:.2})}})},{res:1.4,lift:18,tex:.08,px:0,py:up?110:-110});
const upA=arrow(true);upA.k.x=[{t:-1e9,d:0,a:540,b:540,e:E.lin}];upA.k.y=[{t:-1e9,d:0,a:726,b:726,e:E.lin}];
// dark ledges close to us
const near4=free([-160,1180,1240,1480],c=>{const r=rng(12);cut(c,'M-160 1240 C-60 1232 10 1256 60 1288 C120 1322 220 1318 300 1352 C340 1372 372 1400 380 1480 L-160 1480Z',{color:'#1d1026',to:'#0a0612',lift:0,rim:2});cut(c,'M1240 1236 C1130 1228 1060 1260 1010 1292 C940 1326 860 1322 790 1354 C750 1376 722 1404 716 1480 L1240 1480Z',{color:'#1d1026',to:'#0a0612',lift:0,rim:2});for(let i=0;i<34;i++){const L=i%2,x=L?-130+r()*250:950+r()*250,y=L?1246+Math.max(0,x)*.36:1246+Math.max(0,1080-x)*.3,h=30+r()*64,b=(r()-.5)*40;lines(c,[G.smooth([[x,y+14],[x+b*.3,y-h*.5],[x+b,y-h]],false)[0]],{color:r()>.4?'#1a0e20':'#5a3040',w:4.4,a:1,taper:1})}},{blur:3.4,lift:40,res:.7,tex:.12,z:84});
const bigF=twin(bareN,{x:640,y:300,s:1.15,lift:40,px:0,py:0});
g4.add(birds,inner4,cliffL,cliffR,pines,floor4,low,...pile4,tagN,gateB,deckB,...wk,...goldW,deckF,gateF,gateN,sign4,upA,bigF,near4);
{const st=at('b4','study'),nv=at('b4','never'),co=at('b4','counted'),lo=at('b4','lost'),du=at('b4','during'),wa=at('b4','wait'),re=at('b4','real'),bg=at('b4','bigger');
 // into the light at the end of the aisle
 const z=T4-.5;desk3.to(z,{y:520},.4,'in');for(const n of[plumb,same])n.t1=z+.08;sign3.to(z,{y:'-=460'},.36,'in');bays.forEach((n,i)=>n.to(z,{s:BS[i]*3.4},.75,'in'));near3.to(z,{s:4.6},.6,'in');who.to(z,{s:1.6,y:VY+190},.6,'in');g3.t1=T4+.3;S.sfx(z+.1,'whoosh',.8);
 const D=sh('M478 872 L478 742 C478 700 506 676 540 676 C574 676 602 700 602 742 L602 872Z');through(t=>{const u=E.in(clamp((t-z-.12)/.62));return u<=0?null:u>=1?G.rect(-200,300,1500,1300):D.map(p=>p.map(([x,y])=>[540+(x-540)*lerp(.95,17,u),lerp(800,900,u)+(y-800)*lerp(.95,11,u)]))},{order:9,t0:z,t1:B.b5.t0+.3},g4);
 g4.px=540;g4.py=900;g4.set(-1,{s:.72}).to(z+.1,{s:1},1.05,'soft').to(T4+.7,{s:1.03},B.b5.t0-T4-.7,'sine');
 const hop=(n,t,x,y,h=36)=>{const y0=n.get('y',t);n.to(t,{x},.3,'sine').to(t,{y:Math.min(y0,y)-h},.15,'out').to(t+.15,{y},.15,'in');S.sfx(t+.28,'tap',.3)},yb=x=>DY(x)+3-330*KB,cell=(n,t,i)=>{const x=DX(i)+34;hop(n,t,x,yb(x))};
 // two get through, and leave with a crown
 const pass=(n,g,t)=>{hop(n,t,GXY[0]-6,GXY[1]-330*KB,30);n.t1=t+.24;g.t0=t+.24;g.set(-1,{x:GXY[0]-6,y:GXY[1]-330*KB-8}).to(t+.24,{y:GXY[1]-330*KB},.12,'in').to(t+.42,{s:.36,y:'-=8',shade:.8},.4,'sine');g.t1=t+.82;S.sfx(t+.3,'tick',.8);gateN.to(t+.28,{s:1.12},.1,'out').to(t+.38,{s:1},.35,'spring')};
 pass(wk[0],goldW[0],st-.35);cell(wk[1],T4-.1,7);cell(wk[1],st+.05,8);pass(wk[1],goldW[1],nv+.1);
 cell(wk[3],T4+.2,3);
 // three do not
 const fall=(n,t,i,sp)=>{const x=DX(i)+34;n.to(t-.3,{x},.3,'sine').to(t-.3,{y:yb(x)-34},.15,'out').to(t-.15,{y:yb(x)+20},.17,'in').to(t+.02,{y:1420},.62,'in').to(t-.05,{rot:sp,s:.3},.7,'in').to(t+.1,{shade:.6},.5);n.t1=t+.64;S.sfx(t,'snip',.5);S.sfx(t+.5,'drop',.5)};
 cell(wk[2],T4+.3,3);fall(wk[2],lo+.02,4,210);cell(wk[3],nv,5);fall(wk[3],du+.12,6,-190);cell(wk[4],T4+.1,0);cell(wk[4],co,1);fall(wk[4],wa+.02,2,240);cell(wk[5],co+.4,0);cell(wk[5],wa+.3,1);cell(wk[5],at('b4','so')+.12,3);cell(wk[5],re-.02,5);cell(wk[5],at('b4','could'),7);
 // the pile nobody counted
 pile4.forEach((n,i)=>n.to(co-.15+i*.03,{shade:.02},.5,'sine'));low.to(co-.15,{a:.5},.5);tagN.from(co-.1,{y:'+=190',rot:16},.36,'back');S.sfx(co+.05,'pop',.7);tagN.to(lo+.6,{rot:-4},.1,'out').to(lo+.7,{rot:0},.7,'spring').to(wa+.6,{rot:3},.1,'out').to(wa+.7,{rot:0},.7,'spring');
 bigF.t0=lo-.12;bigF.t1=lo+1;bigF.set(-1,{x:560,y:360,rot:-30}).to(lo-.12,{y:1700,rot:130,x:440},.95,'in');S.sfx(lo-.05,'whoosh',.5);
 // the figure from the archive, with an arrow and no number
 sign4.from(at('b4','so')-.05,{y:'-=560',rot:6},.6,'soft');sign4.sway({rot:.8,period:3.2});S.sfx(re-.3,'slide',.5);
 upA.from(bg-.2,{sy:.02},.42,'back');S.sfx(bg-.1,'pop',.8);sign4.to(bg-.1,{s:.96},.14,'out').to(bg+.04,{s:.92},.5,'spring')}

// ---------- b5: the reasons. The jars once more, then very close: what kept the crown away also took the tooth ----------
const T5=B.b5.t0,plankN=(t,w,o)=>{const g=S.group({px:0,py:-90,...o});g.add(S.dyn(c=>{for(const x of[-w*.36,w*.36])for(let i=0;i<4;i++){c.save();c.translate(x,-84+i*16);c.strokeStyle='#6b3f10';c.lineWidth=5;c.beginPath();c.ellipse(0,0,i%2?2.4:6,10,0,0,7);c.stroke();c.strokeStyle='#f3c55c';c.lineWidth=2.2;c.beginPath();c.ellipse(-.7,-.9,i%2?2.4:6,10,0,0,7);c.stroke();c.restore()}},{}),free([-w/2-12,-44,w/2+12,44],c=>{card(c,G.rrect(-w/2,-34,w,68,8),{lift:0,color:'#fffdf5',to:'#ecd9aa',w:1.6});ink(c,t,0,15,46,{color:'#221509'})},{lift:12,res:1.3,tex:.1}));return g};
const pl5=plankN('Could be smaller',412,{x:263,y:924}),dnA=arrow(false);dnA.k.x=[{t:-1e9,d:0,a:541,b:541,e:E.lin}];dnA.k.y=[{t:-1e9,d:0,a:760,b:760,e:E.lin}];g2.add(pl5,dnA);
const g5=S.group({order:14}),Q=2.2,OY=1290; // scale of the close view, and where the tooth's origin lies
g5.add(free([-160,430,1240,1480],c=>{c.fillStyle=rad(c,520,820,60,820,'#8c3a4c',[.4,'#5f2238'],[1,'#22101e']);c.fillRect(-160,430,1400,1050);
  // the inside of the cheek, fold behind fold
  for(let i=0;i<7;i++){const y=560+i*74,f=noise1(i+40);cut(c,[[[-160,1480],[-160,y+60],...[...Array(72)].map((_,q)=>{const x=-160+q*20;return[x,y+Math.pow((x-540)/420,2)*46+f(q*.13)*17]}),[1240,y+60],[1240,1480]]],{color:mix('#a24a5c','#4a1c34',i/7),to:mix('#7a2f46','#260f20',i/7),lift:11,rough:.9,rim:1.6,paint:q=>vessels(q,60+i*140,y+190,{n:4,len:60,a:.35,w:2.2,seed:i+3})})}
  glow(c,470,760,470,'255,170,130',.34);c.fillStyle=rad(c,520,860,320,900,'rgba(14,4,14,0)',[1,'rgba(14,4,14,.75)']);c.fillRect(-160,430,1400,1050)},{shadow:0,lift:0,z:-300,res:.7,tex:.3}));
const nb=free([-206*Q,-320*Q,206*Q,20],c=>{c.save();c.scale(Q,Q);bareTop(c);c.restore()},{x:-346,y:OY-26,z:-60,lift:26,res:.8,tex:.08}),nb2=twin(nb,{x:1424,y:OY-14,z:-60,lift:26});nb.set(-1,{shade:.26});nb2.set(-1,{shade:.34});
const gumB=free([-160,980,1240,1480],c=>{cut(c,'M-160 1480 L-160 1130 C-50 1130 60 1080 112 1010 C150 1080 320 1120 540 1124 C760 1120 930 1080 968 1010 C1020 1080 1130 1130 1240 1130 L1240 1480Z',{color:'#b85a6c',to:'#6d2a40',lift:0,rough:.8,rim:1.6});
  hole(c,G.ellipse(540,1212,302,82),{color:'#6e2434',to:'#2a0a14',depth:20,rough:.9,lip:'rgba(255,206,204,.85)',paint:q=>{
   [['#b2505e','#6a2232'],['#96404e','#561a2a'],['#7a303e','#421220']].forEach(([A,Z],i)=>cut(q,G.ellipse(540,1220+i*7,280-i*17,73-i*8),{color:A,to:Z,lift:6,rough:1.1,rim:1.2}));
   // bone, with its spongy cut edge
   cut(q,G.ellipse(540,1242,226,52),{color:'#efd9b0',to:'#a37c4c',lift:6,rough:1.2,rim:1.6,paint:z=>{const r=rng(31);for(let i=0;i<90;i++){const a=r()*TAU,k=.84+r()*.14;z.fillStyle=r()>.4?'rgba(96,52,24,.55)':'rgba(255,246,222,.6)';z.beginPath();z.ellipse(540+Math.cos(a)*226*k,1242+Math.sin(a)*52*k,2+r()*5,1.4+r()*2.4,r()*3,0,7);z.fill()}}});
   for(const x of[436,644]){hole(q,G.ellipse(x,1244,92,37),{color:'#3a0f16',to:'#0c0306',depth:14,rough:.9,lip:'rgba(255,236,200,.95)',paint:z=>{for(let i=0;i<4;i++)cut(z,G.ellipse(x+(540-x)*.05*i,1251+i*7,82-i*17,32-i*6),{color:mix('#7e2a34','#0c0306',i/3.2),to:'#0a0205',lift:5,rough:.8,rim:.9})}})}}})},{lift:14,res:.95,tex:.12,z:-20});
// the tooth that was prepared but never crowned
const STMP='M-117 -56 C-112 -112 -107 -160 -97 -202 C-90 -230 -74 -248 -50 -249 C-30 -249 -16 -238 2 -238 C20 -238 32 -250 54 -250 C78 -249 92 -230 98 -202 C107 -160 112 -112 117 -56Z';
const stumpOut=c=>{const s=sh(STMP),LY=k=>s.map(p=>p.map(([x,y])=>[x*(1-k*.135),y>-62?10:lerp(-246+k*13,-56,(y+246)/190)]));
 gild(c,STMP,{color:'#fff3d8',to:'#dcb87c',lift:0,sc:'70,36,8',hc:'255,252,238',lc:'120,74,26',lo:.6,w:3,tex:.2,paint:q=>{[['#f6dfb2','#d2a664'],['#fae8c4','#dcb476'],['#fdf0d4','#e6c48c'],['#fff7e6','#efd4a2']].forEach(([A,Z],i)=>gild(q,LY(i+1),{color:A,to:Z,lift:6,rough:.8,sc:'84,44,10',sa:.5,hc:'255,253,242',lc:'140,92,38',lo:.4,w:1.3,tex:.12,paint:z=>{const L=[];for(let y=-240+i*9;y<-40;y+=5.4){const w=noise1(y+i*50);L.push([...Array(15)].map((_,k)=>[-120+k*17.2,y+Math.sin(k/14*Math.PI)*8+w(k*.7)*1.1]))}lines(z,L,{color:'#9a6a30',w:.7,a:.26})}}));
   // the core, a colder white, let into the top
   gild(q,'M-58 -252 C-55 -206 -53 -176 -44 -150 C-34 -128 34 -128 46 -150 C54 -178 56 -208 62 -252Z',{color:'#eaf1f8',to:'#a9bdd4',lift:0,sc:'40,40,60',hc:'255,255,255',lc:'70,84,110',lo:.8,w:2.2,tex:.2,paint:z=>{gild(z,'M-45 -256 C-42 -208 -40 -184 -33 -166 C-24 -148 24 -148 34 -166 C41 -188 43 -212 49 -256Z',{color:'#f8fbfe',to:'#c4d3e5',lift:4,sc:'50,60,90',hc:'255,255,255',lc:'90,104,130',w:1.4});gild(z,'M-31 -258 C-29 -216 -27 -196 -22 -182 C-15 -170 15 -170 22 -182 C27 -198 29 -216 34 -258Z',{color:'#ffffff',to:'#dde8f3',lift:4,sc:'50,60,90',hc:'255,255,255',lc:'90,104,130',w:1.2})}});
   q.fillStyle=lin(q,0,-116,0,-50,'rgba(96,40,16,0)','rgba(96,36,16,.55)');q.fillRect(-130,-130,260,90);q.fillStyle=lin(q,-116,0,116,0,'rgba(255,255,255,.22)',[.3,'rgba(255,255,255,0)'],[.66,'rgba(70,26,10,.05)'],[1,'rgba(70,26,10,.42)']);q.fillRect(-130,-260,260,220)}});
 // the shoulder cut for the crown
 gild(c,'M-122 -66 C-60 -52 60 -52 122 -66 L126 -48 C60 -32 -60 -32 -126 -48Z',{color:'#fff8e6',to:'#cfa264',lift:4,sc:'70,30,8',hc:'255,255,246',lc:'120,74,26',w:1.4})};
const CRK=[[26,-300],[20,-250],[12,-226],[30,-200],[7,-170],[22,-138],[-5,-104],[11,-70],[-9,-36],[5,4],[0,60],[0,420]];
const half5=d=>free([-300,-590,300,770],c=>{c.save();c.scale(Q,Q);c.save();path(c,[[...CRK,[d*160,420],[d*160,-300]]]);c.clip();rootOut(c,0,1);stumpOut(c);c.restore();
  const e=[[17,-237],...CRK.slice(2,10)];lines(c,[e.map(([x,y])=>[x+d*2.4,y])],{color:d<0?'#7a4416':'#fff6de',w:3.4,a:.85});lines(c,[e.map(([x,y])=>[x+d*.6,y])],{color:'#2c1006',w:1.8,a:.9});
  // side cracks run off it
  lines(c,d<0?[[[7,-170],[-10,-160],[-22,-140],[-26,-118]],[[-5,-104],[-20,-92],[-34,-90]]]:[[[30,-200],[44,-190],[52,-168]],[[22,-138],[38,-124],[44,-100],[42,-84]]],{color:'#3a1608',w:2.2,a:.8,taper:.8});c.restore()},{px:0,py:60*Q,lift:18,res:1.15,tex:.05});
const t5=S.group({x:540,y:OY,px:0,py:0}),dark5=free([-120,-590,150,150],c=>{c.save();c.scale(Q,Q);cut(c,G.strip([[13,-229],...CRK.slice(3,11)],t=>30-t*12),{color:'#3a0d10',to:'#1a0608',lift:0,rim:0});c.restore()},{lift:0,shadow:0,res:.8}),hL=half5(-1),hR=half5(1);t5.add(dark5,hL,hR);
const gumF=free([-160,960,1240,1480],c=>{const E='M-160 1480 L-160 1186 C-60 1196 60 1138 112 1030 C142 1122 300 1182 540 1186 C780 1182 938 1122 968 1030 C1020 1138 1140 1196 1240 1186 L1240 1480Z',s=sh(E);
  cut(c,E,{color:'#e58c98',to:'#7a3048',lift:0,rough:.8,rim:2.4,paint:q=>{const f=noise1(9);[[20,'#dd7f8d','#8a3a50'],[46,'#d06f80','#7c3048'],[96,'#bd5c70','#692740'],[150,'#a34b60','#4c1c32']].forEach(([d,A,Z],i)=>cut(q,s.map(p=>p.map(([x,y])=>[x,y+d+f(x/70+i*3)*7])),{color:A,to:Z,lift:6,rough:.9,rim:1.1}));
   const r=rng(4);for(let i=0;i<420;i++){const x=-140+r()*1360,y=1070+r()*330;q.fillStyle=r()>.5?'rgba(255,214,214,.3)':'rgba(110,24,48,.3)';q.beginPath();q.ellipse(x,y,1.4+r()*2.4,1+r()*1.6,0,0,7);q.fill()}for(let i=0;i<8;i++)vessels(q,20+i*150,1440,{n:4,len:90,a:.4,w:3,seed:i+20})}});
  // the wet rim of the margin
  cut(c,G.strip([[150,1112],[250,1160],[380,1182],[520,1190]],t=>1+7*Math.sin(Math.PI*t)),{color:'#fff0ee',lift:0,a:.6,rim:0,tex:0})},{lift:24,res:.95,tex:.14});
const cr5=crown({x:540,y:OY-96,s:Q},2.2),cr5i=S.group({x:540,y:OY-96,s:Q,px:0,py:-80});cr5i.add(cr5.in);cr5.kids=cr5.kids.filter(n=>n!==cr5.in); // the far wall of the hollow lies behind the tooth, the crown itself in front
// what holds it back
const tag5=(w,h,draw,d=1)=>free([-w/2-46,-h/2-16,w/2+46,h/2+16],c=>{c.save();c.scale(d,1);const s=`M${-w/2} ${-h/2} L${w/2-8} ${-h/2} L${w/2+34} 0 L${w/2-8} ${h/2} L${-w/2} ${h/2}Z`;card(c,s,{lift:0,color:'#fffdf4',to:'#ead6a4',w:2});const z=T.G.offset(sh(s),-9)[0];lines(c,[[...z,z[0]]],{color:V,w:2.6,a:.85});hole(c,G.ellipse(w/2+4,0,9),{color:'#3a1810',depth:4,lip:'rgba(255,220,140,1)'});brass(c,G.add(G.ellipse(w/2+4,0,15),G.ellipse(w/2+4,0,9)),{lift:2,w:.7});c.restore();draw(c)},{lift:22,res:1.4,tex:.12,px:d*(w/2+4),py:0});
const tC=tag5(222,128,c=>{ink(c,'Cost',-9,28,78,{color:'#221509'})}),tD=tag5(250,146,c=>{ink(c,'Doubtful',8,-9,47,{color:'#221509'});ink(c,'tooth',8,43,47,{color:'#221509'})},-1);
const steel=(c,s,o={})=>gild(c,s,{color:'#eef4fb',to:'#6d83a4',sc:'6,12,34',sa:.8,hc:'255,255,255',lc:'34,50,84',lo:.7,w:2.4,tex:.1,...o});
// extraction forceps, beaks as wide as the neck of the tooth
const beak=d=>free([-370,-560,370,60],c=>{c.save();c.scale(d,1);steel(c,'M0 -508 C96 -478 196 -404 268 -292 C324 -204 334 -92 304 12 C298 32 276 38 262 28 L244 4 C262 -80 250 -170 204 -250 C158 -328 88 -378 0 -396Z',{lift:0,paint:q=>{q.fillStyle=lin(q,60,-460,300,-120,[0,'rgba(255,255,255,.0)'],[.4,'rgba(255,255,255,.85)'],[.55,'rgba(120,146,184,.2)'],[1,'rgba(20,34,66,.55)']);q.fillRect(0,-520,360,600);cut(q,'M40 -470 C130 -430 210 -350 262 -262 C300 -190 306 -100 288 -10 C300 -110 286 -190 246 -262 C196 -348 120 -420 40 -446Z',{color:'#ffffff',a:.75,lift:0,rim:0,tex:0});for(let i=0;i<9;i++)lines(q,[[[246+i*1.2,2-i*14],[272+i*1.6,8-i*14]]],{color:'#26385c',w:3,a:.75})}});c.restore()},{px:0,py:-440,lift:26,res:1,tex:.06});
const fc=S.group({x:540,y:1128,px:0,py:0}),bk=[beak(-1),beak(1)];fc.add(...bk,free([-80,-520,80,-360],c=>{steel(c,G.ellipse(0,-440,66),{lift:0});steel(c,G.ellipse(0,-440,44),{lift:5,color:'#ffffff',to:'#7f95b6'});hole(c,G.rrect(-28,-445,56,10,3),{color:'#1c2c4c',depth:3})},{lift:14,res:1.2,tex:.06}));
// string: from its tag to whatever it holds
const cord5=(from,to,t0)=>S.dyn((c,t)=>{if(t<t0)return;const[a,b]=[from(t),to(t)];if(!b)return;const sag=Math.max(0,70-Math.hypot(a[0]-b[0],a[1]-b[1])*.1);c.save();c.lineCap='round';c.shadowColor='rgba(16,2,4,.7)';c.shadowBlur=7;c.shadowOffsetY=6;c.shadowOffsetX=4;c.strokeStyle='#d8452c';c.lineWidth=6.5;c.beginPath();c.moveTo(...a);c.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+sag,...b);c.stroke();c.shadowColor='rgba(0,0,0,0)';c.strokeStyle='rgba(255,206,184,.7)';c.lineWidth=1.7;c.translate(-1,-1.6);c.stroke();c.restore()},{});
const near5=free([-160,1240,1240,1480],c=>{for(const d of[0,1]){c.save();if(d){c.translate(1080,0);c.scale(-1,1)}cut(c,'M-160 1290 C-40 1276 90 1296 190 1318 C300 1340 430 1346 552 1348 L552 1480 L-160 1480Z',{color:'#2a1020',to:'#0c050d',lift:0,rim:0});c.restore()}},{blur:7,lift:40,res:.5,tex:.1,z:84});
{const cl=at('b5',"clinic's"),gp=at('b5','gap'),cd=at('b5','could'),sm=at('b5','smaller'),co=at('b5','Cost'),or=at('b5','or'),db=at('b5','doubtful'),dl=at('b5','delay'),cr=at('b5','crown'),th=at('b5','then'),en=at('b5','end'),ex=at('b5','extraction');
 // the view drops out of the gorge, back to the clinic's shelf
 const w=T5-.42;g2.t1=co+.5;g2.set(T3+.4,{a:0}).set(w-.02,{a:1,x:0,y:1010}).to(w,{y:0},.55,'soft');big.t1=Math.min(big.t1,T3);g4.to(w,{y:'-=960'},.42,'in');S.sfx(w+.05,'whoosh',.7);
 signG.to(cl-.05,{rot:-3},.1,'out').to(cl+.05,{rot:0},.8,'spring');pl5.from(gp-.12,{y:'-=190',rot:9},.4,'back');pl5.t0=gp-.12;S.sfx(gp,'tap',.6);pl5.sway({rot:1.2,period:2.1});
 dnA.from(cd+.05,{sy:.02},.34,'back');S.sfx(cd+.15,'pop',.8);dnA.to(sm,{y:'+=26'},.16,'out').to(sm+.16,{y:'-=26'},.4,'spring');
 // through the glass, onto one tooth
 const z=co-.2,X0=810,Y0=930;S.cam.to(z-.1,{s:1.5,x:150,y:20},.5,'in').to(z+.42,{s:1,x:0,y:0},.01,'lin').to(z+.44,{s:1.035,y:-6},5.6,'sine');S.sfx(z,'whoosh',.8);
 g5.t0=z;g5.t1=B.b6.t0+.35;g5.add(nb,nb2,gumB,cr5i,t5,gumF,cr5,fc,near5);
 through(t=>{const u=E.in(clamp((t-z)/.4));return u<=0?null:u>=1?G.rect(-300,200,1700,1500):G.ellipse(lerp(X0,540,u),lerp(Y0,900,u),lerp(20,980,u))},{order:14,t0:z,t1:B.b6.t0+.35},g5);
 // the price tag takes hold of the crown and takes it up
 const PA=[152,716],PD=[910,772],park=(n,[x,y])=>{n.k.x=[{t:-1e9,d:0,a:x,b:x,e:E.lin}];n.k.y=[{t:-1e9,d:0,a:y,b:y,e:E.lin}]};park(tC,PA);park(tD,PD);
 const cC=cord5(t=>[tC.get('x',t)+113,tC.get('y',t)],t=>{const k=cr5.get('s',t),a=cr5.get('rot',t)*Math.PI/180,x=-108*k,y=-46*k;return[cr5.get('x',t)+x*Math.cos(a)-y*Math.sin(a),cr5.get('y',t)-80*k*0+x*Math.sin(a)+y*Math.cos(a)]},co+.08);
 const thr5=cord5(t=>[540,470],t=>{const k=cr5.get('s',t),a=cr5.get('rot',t)*Math.PI/180;return[cr5.get('x',t)+Math.sin(a)*296*k,cr5.get('y',t)-Math.cos(a)*296*k]},-1);g5.add(thr5);
 g5.add(cC,tC);tC.from(co-.08,{y:'-=420',rot:-40},.42,'back');S.sfx(co+.1,'slide',.6);tC.sway({rot:2.2,period:1.9});
 for(const n of[cr5,cr5i])n.to(or-.02,{y:'-=64',rot:-4,x:'-=8'},.3,'back').to(db-.34,{y:'-=330',rot:-11,x:'-=30'},.5,'io').to(dl-.05,{y:'-=60',rot:-15},.28,'back').to(cr+.05,{rot:-9},.45,'sine').to(th-.05,{y:'-=520'},.4,'in');S.sfx(or+.05,'pop',.7);
 // the crack
 hL.to(db+.02,{rot:-1.7},.2,'back').to(at('b5','tooth')-.02,{rot:-2.5},.2,'out');hR.to(db+.02,{rot:1.7},.2,'back').to(at('b5','tooth')-.02,{rot:2.5},.2,'out');S.sfx(db+.02,'snip',.9);
 g5.add(cord5(t=>[tD.get('x',t)-123,tD.get('y',t)],t=>{const u=E.out(clamp((t-db-.1)/.3));if(u<=0)return null;const y=t5.get('y',t)-1290;return[lerp(790,566,u)+t5.get('x',t)-540,lerp(772,866,u)+y]},db+.1),tD);tD.from(db-.02,{x:'+=330',rot:20},.36,'back');tD.sway({rot:1.4,period:2.3});
 // and the forceps end it
 fc.t0=en-.35;fc.set(-1,{y:1128-760});bk[0].set(-1,{rot:9});bk[1].set(-1,{rot:-9});fc.to(en-.33,{y:1128},.42,'soft');bk[0].to(en+.08,{rot:0},.16,'in');bk[1].to(en+.08,{rot:0},.16,'in');S.sfx(en+.2,'tap',.9);
 for(const n of[t5,fc]){n.to(ex-.4,{rot:-2.2},.14,'sine').to(ex-.26,{rot:2},.15,'sine').to(ex-.11,{rot:0,y:'-=170'},.24,'back').to(ex+.13,{y:'-=980',x:'+=470',rot:17},.42,'in');n.t1=ex+.62}S.sfx(ex-.12,'tear',.9);S.sfx(ex+.16,'whoosh',.5);
 tD.to(ex+.2,{x:'+=560',y:'-=360',rot:34},.36,'in');
 // the crown comes back on its thread: nothing left to sit on
 gumF.to(ex-.06,{y:'+=88',shade:.12},.46,'soft');
 for(const n of[cr5,cr5i]){n.set(ex+.1,{s:1.56,x:430,y:380,rot:-20}).to(ex+.33,{x:548,y:1088,rot:9},.4,'soft').to(ex+.73,{rot:-6,x:536},.44,'sine').to(ex+1.17,{rot:4,x:543},.5,'sine')}S.sfx(ex+.55,'tick',.8);
 thr5.t0=ex+.3}

// ---------- b6: the page. Whatever date the pencil rings, the date falls out ----------
const T6=B.b6.t0,g6=S.group({order:19,x:0,y:0}),CW=212,CH=196,PY=716,PXO=540-3.5*CW,cell6=(c,r)=>[PXO+(c+.5)*CW,PY+(r+.5)*CH];
const DAYS6=[...Array(21)].map((_,i)=>({n:i+8,c:i%7,r:Math.floor(i/7)})),num6=(c,n,x,y)=>{c.font=font(126,800);c.textAlign='center';c.textBaseline='alphabetic';c.fillText(String(n),x,y+47)};
const page6=S.group({x:540,y:490,px:0,py:0,rot:-2.3});
page6.add(free([-870,-60,870,860],c=>{c.translate(-540,-470);const X0=PXO-40,X1=PXO+7*CW+40,YB=PY+3*CH+44;
 // two older pages under it
 for(const[d,k]of[[22,'#cdbb93'],[11,'#e4d6b2']])card(c,[[[X0+d*.6,440],[X1+d,440],[X1+d,YB+d],[X0+d*.6,YB+d]]],{color:k,to:mix(k,'#8a6a3a',.35),lift:6,rough:1});
 card(c,[[[X0,430],[X1,430],[X1,YB],[X0,YB]]],{color:'#fffcf2',to:'#f1e5c8',lift:8,rough:.9,paint:q=>{
  // window light, thrown across the paper
  q.save();q.globalAlpha=.55;q.fillStyle='#fff6d2';for(const[a,b]of[[180,300],[330,450]])fill(q,[[[a,430],[b,430],[b+420,YB+20],[a+420,YB+20]]],'rgba(255,244,200,.9)');q.restore();q.fillStyle=rad(q,470,760,120,900,'rgba(255,250,230,.35)',[.5,'rgba(236,214,166,.12)'],[1,'rgba(120,84,40,.42)']);q.fillRect(X0,420,X1-X0,YB-400);
  // red band with the days of the week
  gild(q,[[[X0,420],[X1,420],[X1,PY-22],[X0,PY-22]]],{color:'#d9553b',to:'#b33620',lift:7,sc:'50,10,0',hc:'255,214,196',lc:'90,14,4',rough:.8,tex:.35,paint:z=>{for(let i=0;i<7;i++){const x=PXO+(i+.5)*CW;gild(z,G.ellipse(x,PY-58,33),{color:'#c4452d',to:'#a83019',lift:-0,hc:'120,20,6',lc:'255,200,176',w:1.4});ink(z,'SMTWTFS'[i],x,PY-40,52,{color:'#fff1df',press:0})}}});lines(q,[[[X0,PY-15],[X1,PY-15]]],{color:'#d8a24a',w:2.4,a:.9});
  // the grid, pressed in; a gold moon in the corner of every day
  for(let i=0;i<=7;i++)lines(q,[[[PXO+i*CW,PY],[PXO+i*CW,PY+3*CH]]],{color:'#9c8456',w:2,a:.55,emboss:.9});for(let j=0;j<=3;j++)lines(q,[[[PXO,PY+j*CH],[PXO+7*CW,PY+j*CH]]],{color:'#9c8456',w:2,a:.55,emboss:.9});
  for(const{c:i,r:j}of DAYS6){const[x,y]=cell6(i,j),k=(i+j*7)/20,X=x-CW/2+27,Y=y-CH/2+27,R=13,f=Math.cos(k*TAU);cut(q,G.ellipse(X,Y,R),{color:'#d9cba4',to:'#bfae82',lift:0,rim:.7});const p=[],w=k<=.5;for(let m=0;m<=16;m++){const a=-Math.PI/2+m/16*Math.PI;p.push([X+(w?1:-1)*Math.cos(a)*R,Y+Math.sin(a)*R])}for(let m=16;m>=0;m--){const a=-Math.PI/2+m/16*Math.PI;p.push([X+(w?1:-1)*Math.cos(a)*R*f,Y+Math.sin(a)*R])}gild(q,[p],{color:'#f4c552',to:'#c28526',lift:1.5,rough:0,w:.6})}
  // every date is cut right through
  const b=[PXO,PY,7*CW,3*CH];punch(q,b,z=>{for(const{n,c:i,r:j}of DAYS6)num6(z,n,...cell6(i,j))},z=>{z.fillStyle=lin(z,0,PY,0,PY+3*CH,'#e6d9b6','#d3c193');z.fillRect(...b)},{depth:7,sh:.5,lip:'rgba(255,255,255,1)'})}})},{lift:40,res:.95,tex:.1}));
const digit=n=>free([-104,-74,104,74],c=>{c.save();c.fillStyle='#0f1c3c';num6(c,n,2.4,3.4);c.fillStyle=lin(c,0,-50,0,56,'#5f86cc',[.45,'#33589f'],[1,'#1c3466']);num6(c,n,0,0);c.globalCompositeOperation='source-atop';c.lineWidth=2.6;c.strokeStyle='rgba(196,220,255,.75)';c.font=font(126,800);c.textAlign='center';c.strokeText(String(n),-1.4,45.4);c.restore()},{lift:5,res:1.2,tex:.35});
const dg=DAYS6.map(d=>{const[x,y]=cell6(d.c,d.r),n=digit(d.n);n.k.x=[{t:-1e9,d:0,a:x-540,b:x-540,e:E.lin}];n.k.y=[{t:-1e9,d:0,a:y-470,b:y-470,e:E.lin}];page6.add(n);return Object.assign(d,{node:n})}),day6=n=>dg.find(d=>d.n===n);
// the red pencil, close to us; its point is the origin
const pencil=free([-60,-60,900,640],c=>{c.rotate(.58);const H=54;gild(c,[[[150,-H],[1000,-H],[1000,H],[150,H]]],{color:'#e2563c',to:'#9c2614',lift:0,sc:'50,8,0',hc:'255,210,190',lc:'80,12,2',w:2.6,paint:q=>{q.fillStyle='#ef7358';q.fillRect(140,-H,900,34);q.fillStyle='rgba(255,236,222,.75)';q.fillRect(140,-H+12,900,7);q.fillStyle='#8a1f10';q.fillRect(140,18,900,H);for(const y of[-20,18])lines(q,[[[140,y],[1000,y]]],{color:'#5e1106',w:1.6,a:.7});ink(q,'',0,0,1)}});
  gild(c,G.smooth([[166,-H],[150,-34],[163,-18],[148,0],[163,20],[150,36],[166,H],[66,20],[60,0],[66,-20]]),{color:'#f6d9a4',to:'#b57f42',lift:0,sc:'50,20,0',w:1.8,paint:q=>{for(let i=-4;i<5;i++)lines(q,[[[60,i*4],[170,i*12]]],{color:'#8a5628',w:1.3,a:.45})}});
  gild(c,'M76 -23 C60 -18 20 -5 0 0 C20 6 60 18 76 23 C70 8 70 -8 76 -23Z',{color:'#f06a4c',to:'#9c2614',lift:0,sc:'50,8,0',hc:'255,220,204',lc:'80,12,2',w:2})},{lift:46,res:1,tex:.12,px:0,py:0,z:60});
// rings of red pencil, drawn as the point goes round
const RG=[[17,'No'],[25,'has'],[12,'long']].map(([n],i)=>{const d=day6(n),[x,y]=cell6(d.c,d.r);return{d,x:x-540,y:y-470,a0:-2.2+i*.6,rx:98,ry:82}}),ringP=(g,u)=>{const a=g.a0+u*(TAU+.45),k=1+.05*Math.sin(a*1.5+g.a0)+u*.035;return[g.x+Math.cos(a)*g.rx*k,g.y+Math.sin(a)*g.ry*k]};
const rings=S.dyn((c,t)=>{for(const g of RG){const u=clamp((t-g.t)/g.dt);if(u<=0)continue;const N=Math.ceil(64*u);for(const[w,a,o]of[[13,.32,1.5],[9.5,.95,0]]){c.strokeStyle=`rgba(${o?'120,24,8':'222,70,44'},${a})`;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();for(let i=0;i<=N;i++){const[p,q]=ringP(g,u*i/N);i?c.lineTo(p+o,q+o*1.4):c.moveTo(p+o,q+o*1.4)}c.stroke()}c.strokeStyle='rgba(255,196,170,.55)';c.lineWidth=2;c.beginPath();for(let i=0;i<=N;i++){const[p,q]=ringP(g,u*i/N),j=Math.sin(i*2.1)*2;i?c.lineTo(p-1.5+j,q-2):c.moveTo(p-1.5,q-2)}c.stroke()}},{});page6.add(rings);
const near6=free([-160,1270,1240,1480],c=>{cut(c,'M-160 1322 C100 1300 330 1316 560 1312 C800 1308 1000 1296 1240 1310 L1240 1480 L-160 1480Z',{color:'#1b2440',to:'#090d1c',lift:0,rim:2})},{blur:5,lift:40,res:.5,tex:.1});
g6.add(page6,pencil,near6);
{const no=at('b6','No'),tr=at('b6','trial'),hs=at('b6','has'),sn=at('b6','shown'),hw=at('b6','how'),lg=at('b6','long'),is=at('b6','is'),sf=at('b6','safe'),w=T6-.42;
 // the page comes down over everything
 g6.t0=w;page6.set(-1,{fold:86,y:490}).to(w,{fold:0},.42,'in').to(w+.42,{fold:7},.09,'out').to(w+.51,{fold:0},.22,'spring');near6.from(w+.2,{y:'+=160'},.3,'out');S.sfx(w+.1,'whoosh',.5);S.sfx(w+.4,'flip',.9);
 const dt=[.34,.32,.3],ts=[tr-.06,sn-.02,lg-.1];RG.forEach((g,i)=>{g.t=ts[i];g.dt=dt[i]});
 const R=-2.3*Math.PI/180,st=(x,y)=>[540+x*Math.cos(R)-y*Math.sin(R),490+x*Math.sin(R)+y*Math.cos(R)];
 pencil.t0=w+.3;{const p0=st(...ringP(RG[0],0));pencil.set(-1,{x:p0[0]+560,y:p0[1]+420,rot:-8});let last=w+.34;RG.forEach((g,i)=>{const s=st(...ringP(g,0));pencil.to(last,{x:s[0],y:s[1],rot:0},Math.max(.1,g.t-last),'io');for(let k=1;k<=12;k++){const q=st(...ringP(g,k/12));pencil.to(g.t+(k-1)/12*g.dt,{x:q[0],y:q[1],rot:Math.sin(k/12*TAU)*4},g.dt/12,'lin')}last=g.t+g.dt+.12;S.sfx(g.t,'slide',.55)});pencil.to(last+.06,{x:'+=130',y:'+=110',rot:-10},.4,'out').to(sf+.2,{x:'+=26',y:'+=20'},1.4,'sine')}
 // and the date it rings lets go
 const drop=(d,t,k=1)=>{const n=d.node,s=(d.n%2?1:-1);n.to(t,{rot:s*9,lift:22,s:1.06},.12,'out').to(t+.1,{y:'+=940'},.62*k,'in').to(t+.1,{x:'+='+s*(20+d.n%5*16),rot:s*(70+d.n%4*30),fold:s*50},.62*k,'in');n.t1=t+.1+.62*k};
 drop(RG[0].d,hs-.02);S.sfx(hs,'drop',.7);drop(RG[1].d,hw-.02);S.sfx(hw,'drop',.7);drop(RG[2].d,is-.02);S.sfx(is,'drop',.7);
 const rest=dg.filter(d=>!RG.some(g=>g.d===d));rest.forEach((d,i)=>drop(d,sf-.06+((d.c*3+d.r*5)%7)*.045+d.r*.02,.9));S.sfx(sf,'tear',.6);S.sfx(sf+.2,'drop',.8)}

// ---------- b7: the film. We study the root tips while the crown gathers cobwebs in the dark ----------
const T7=B.b7.t0,g7=S.group({order:18});
// a periapical film of the same molar, painted soft like a real one
const RW=1000,RH=760,RO=[486,226],RS=1.2;let _rad;const radio=()=>{if(_rad)return _rad;const k=1.35*Math.max(.7,LO),mk=()=>{const c=createCanvas(Math.round(RW*k),Math.round(RH*k)),x=c.getContext('2d');x.scale(k,k);return[c,x]},[C,x]=mk(),r=rng(12);
 const soft=(b,f,a=1,op='source-over')=>{const[L,l]=mk();f(l);x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=a;x.globalCompositeOperation=op;x.filter=`blur(${b*k}px)`;x.drawImage(L,0,0);x.restore()};
 x.fillStyle='#05080d';x.fillRect(0,0,RW,RH);
 const crest=X=>{let y=RO[1]+30;for(const c of[RO[0]-196,RO[0]+226])y=Math.min(y,RO[1]-6+Math.pow(Math.abs(X-c)/60,2)*9);return Math.max(y,RO[1]-6)};
 // bone: a grey field, coarse and fine trabeculae, denser toward the lower border
 soft(9,l=>{l.fillStyle=lin(l,0,RO[1],0,RH,'#59626d',[.5,'#6b7580'],[1,'#808a95']);l.beginPath();l.moveTo(-40,crest(-40));for(let X=-40;X<=RW+40;X+=12)l.lineTo(X,crest(X));l.lineTo(RW+40,RH+40);l.lineTo(-40,RH+40);l.fill()});
 // trabeculae: ridges of warped noise, a net of fine bright bars round dark marrow
 {const w=Math.round(RW*k*.72),h=Math.round(RH*k*.72),q=createCanvas(w,h),z=q.getContext('2d'),im=z.createImageData(w,h),d=im.data,H=new Float32Array(65536);for(let i=0;i<65536;i++)H[i]=r();const N=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v),f=(i,j)=>H[((i&255)<<8)|(j&255)];return(f(X,Y)*(1-a)+f(X+1,Y)*a)*(1-b)+(f(X,Y+1)*(1-a)+f(X+1,Y+1)*a)*b},rg=(x,y)=>1-Math.abs(2*N(x,y)-1),S0=RW/w;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=i*S0,Y=j*S0,cy=crest(X);if(Y<cy-14){continue}const wx=N(X/46+9,Y/46)*30,wy=N(X/46,Y/46+31)*30,A=Math.pow(rg((X+wx)/27,(Y+wy)/21),3.2),C=Math.pow(rg((X-wy)/13+70,(Y+wx)/11+20),3),D=N(X/120+4,Y/90),v=clamp(.30+D*.16+(Y-RO[1])/RH*.16+A*.27+C*.13+(N(X/3.1,Y/3.1)-.5)*.05),e=clamp((Y-cy+14)/22),o=(j*w+i)*4,hard=Math.exp(-Math.pow((Y-cy-6)/9,2))*.16;d[o]=(v+hard)*226;d[o+1]=(v+hard)*236;d[o+2]=(v+hard)*246;d[o+3]=e*255}
  z.putImageData(im,0,0);x.save();x.filter=`blur(${1.1*k}px)`;x.drawImage(q,0,0,RW,RH);x.restore()}
 // the canal of the nerve, two pale lines
 soft(2.4,l=>{for(const d of[0,40]){l.strokeStyle='rgba(214,224,234,.5)';l.lineWidth=4;l.beginPath();l.moveTo(-20,RH-66+d);l.bezierCurveTo(300,RH-20+d,640,RH-24+d,RW+20,RH-92+d);l.stroke()}l.fillStyle='rgba(10,14,20,.28)';l.beginPath();l.moveTo(-20,RH-64);l.bezierCurveTo(300,RH-18,640,RH-22,RW+20,RH-90);l.lineTo(RW+20,RH-54);l.bezierCurveTo(640,RH+14,300,RH+18,-20,RH-28);l.fill()});
 const tooth=(ox,root,cr,filled,sx=1)=>{const at=(l,f)=>{l.save();l.translate(ox,RO[1]);l.scale(RS*sx,RS);f(l);l.restore()};
  soft(1.6,l=>at(l,l=>{l.beginPath();l.rect(-400,-14,800,600);l.clip();l.lineJoin='round';path(l,root);l.strokeStyle='rgba(232,240,246,.75)';l.lineWidth=15;l.stroke();l.strokeStyle='#0a0e14';l.lineWidth=9;l.stroke()}));
  soft(1.7,l=>at(l,l=>{path(l,root);l.fillStyle=lin(l,-150,0,150,0,'#8f99a4',[.25,'#c2cad2'],[.5,'#a3adb7'],[.75,'#c4ccd4'],[1,'#8b95a0']);l.fill();}));
  soft(3,l=>at(l,l=>{path(l,cr);l.fillStyle='#b8c1c9';l.fill();l.save();path(l,cr);l.clip();path(l,cr);l.strokeStyle='#f0f4f6';l.lineWidth=70;l.stroke();l.restore()}));
  if(!filled)soft(3,l=>at(l,l=>{l.fillStyle='rgba(28,34,44,.62)';if(root===ROOTP){path(l,'M-24 -190 C-10 -214 10 -214 24 -190 C22 -100 12 60 8 220 C4 300 -8 300 -12 220 C-18 60 -26 -100 -24 -190Z')}else path(l,'M-88 -176 C-60 -204 60 -204 88 -176 C90 -120 96 -40 108 60 C116 160 118 240 112 306 C100 240 98 160 84 70 C76 10 50 -30 0 -34 C-50 -30 -76 10 -86 70 C-100 160 -102 240 -104 306 C-116 240 -114 160 -106 60 C-94 -40 -90 -120 -88 -176Z');l.fill()}))};
 // a faint shadow at one root tip: healing takes months to show, and may not show at all
 soft(9,l=>{l.save();l.translate(RO[0]-108*RS,RO[1]+338*RS);l.fillStyle=rad(l,0,0,6,82,'rgba(4,7,12,.95)',[.5,'rgba(4,7,12,.75)'],[1,'rgba(4,7,12,0)']);l.beginPath();l.ellipse(0,0,86,74,0,0,7);l.fill();l.restore()});
 tooth(RO[0]-372,ROOTP,CRN.replace(/x/g,''),0,.86);tooth(RO[0]+462,ROOTM,CRN,0);tooth(RO[0],ROOTM,CRN,1);
 // filled canals, cotton (dark) and a temporary filling
 soft(1.5,l=>{l.translate(...RO);l.scale(RS,RS);l.fillStyle='rgba(20,26,36,.8)';path(l,'M-86 -200 L90 -200 C98 -150 98 -110 90 -70 C84 -44 52 -30 36 -44 C14 -56 -12 -56 -34 -44 C-52 -30 -82 -44 -88 -70 C-96 -110 -94 -150 -86 -200Z');l.fill();l.fillStyle='#ffffff';path(l,'M-70 -330 L74 -330 L84 -190 L-80 -190Z');l.fill();
  l.lineCap='round';l.lineJoin='round';const cn=(p,w0,w1)=>{const q=G.smooth(p,false)[0];for(let i=1;i<q.length;i++){const u=i/q.length;l.strokeStyle='#ffffff';l.lineWidth=lerp(w0,w1,u);l.beginPath();l.moveTo(...q[i-1]);l.lineTo(...q[i]);l.stroke()}};cn([[-70,-48],[-88,0],[-104,80],[-112,170],[-110,250],[-104,312]],24,6);cn([[72,-48],[88,0],[108,80],[120,170],[122,250],[116,306]],24,6);cn([[-62,-46],[-70,4],[-84,84],[-94,170],[-98,250],[-101,308]],14,4)});
 // grain, vignette, the dot that marks the side
 {const[L,l]=mk();l.fillStyle='#808080';l.fillRect(0,0,RW,RH);l.globalAlpha=.9;l.fillStyle=l.createPattern(TEX,'repeat');l.fillRect(0,0,RW,RH);x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=.1;x.globalCompositeOperation='overlay';x.drawImage(L,0,0);x.restore()}
 x.fillStyle=rad(x,RW*.48,RH*.52,260,680,'rgba(0,0,0,0)',[1,'rgba(0,0,0,.62)']);x.fillRect(0,0,RW,RH);x.fillStyle='rgba(120,170,230,.09)';x.fillRect(0,0,RW,RH);x.strokeStyle='rgba(230,240,250,.5)';x.lineWidth=2;x.beginPath();x.arc(RW-40,RH-38,9,0,7);x.stroke();return _rad=C};
const FX=470,FY=918,FK=.95;
g7.add(free([-160,430,1240,1480],c=>{c.fillStyle=rad(c,470,900,200,900,'#2a4270',[.45,'#131f3d'],[1,'#060a18']);c.fillRect(-160,430,1400,1050);
  // other films waiting on their line
  lines(c,[G.smooth([[-160,560],[300,606],[800,600],[1240,556]],false)[0]],{color:'#5a6e94',w:4,a:.7});for(const[x,y,a]of[[-40,640,-.05],[250,664,.03],[640,664,-.02],[1010,644,.05]]){c.save();c.translate(x,y);c.rotate(a);cut(c,G.rrect(-140,-20,280,232,9),{color:'#26355a',to:'#131d38',lift:12,rim:1.2});c.globalAlpha=.34;c.drawImage(radio(),-128,-8,256,196);c.globalAlpha=1;cut(c,G.rrect(-13,-50,26,46,4),{color:'#8c6a3a',to:'#4f3616',lift:5});c.restore()}
  // the ledge
  plank(c,G.rect(-160,1306,1400,180),'#2a2233','#0c0a14',91,{lift:14,g:.16});cut(c,G.rect(-160,1304,1400,6),{color:'#6f6480',to:'#3b3450',lift:3,rough:.4})},{shadow:0,lift:0,z:-240,res:.8,tex:.25}));
// the light box, and its light
const box7=free([-560,-436,560,436],c=>{cut(c,G.rrect(-536,-412,1072,824,30),{color:'#8294b4',to:'#2f3c5c',lift:0,rim:2.4});hole(c,G.rrect(-512,-388,1024,776,16),{color:'#f4fbff',to:'#c3dcf6',depth:10,rough:.2,lip:'rgba(255,255,255,.9)'});c.fillStyle=rad(c,0,0,100,620,'rgba(255,255,255,.9)',[1,'rgba(140,180,230,.35)']);c.fillRect(-512,-388,1024,776);for(const[x,y]of[[-524,-400],[524,-400],[-524,400],[524,400]])gild(c,G.ellipse(x,y,6),{color:'#dfe8f6',to:'#62738f',lift:2,sc:'0,0,20',hc:'255,255,255',lc:'20,30,60',w:.8})},{x:FX,y:FY,rot:-1.6,lift:30,res:.8,tex:.12}),off7=free([-516,-392,516,392],c=>{cut(c,G.rrect(-512,-388,1024,776,16),{color:'#1c2742',to:'#0b1226',lift:0,rim:0})},{x:FX,y:FY,rot:-1.6,shadow:0,lift:0,res:.4,a:0}),halo7=S.glow({x:FX,y:FY,r:860,color:'#9fc8ff',a:.42});
const film7=free([-520,-400,520,400],c=>{cut(c,G.rrect(-RW*FK/2-9,-RH*FK/2-9,RW*FK+18,RH*FK+18,20),{color:'#10151f',to:'#05070c',lift:0,rim:1.6,tex:.05});inside(c,G.rrect(-RW*FK/2,-RH*FK/2,RW*FK,RH*FK,14),q=>q.drawImage(radio(),-RW*FK/2,-RH*FK/2,RW*FK,RH*FK));cut(c,G.strip([[-440,-330],[-452,-60],[-440,150]],t=>1+20*Math.sin(Math.PI*t)),{color:'#dcecff',a:.09,lift:0,rim:0,tex:0})},{x:FX,y:FY,rot:-1.6,lift:12,res:1.25,tex:.05});
const f2s=(dx,dy)=>{const a=-1.6*Math.PI/180,x=(RO[0]+dx*RS-RW/2)*FK,y=(RO[1]+dy*RS-RH/2)*FK;return[FX+x*Math.cos(a)-y*Math.sin(a),FY+x*Math.sin(a)+y*Math.cos(a)]};
// the lens really magnifies what lies under it
const LR=140,lens7=S.group({px:0,py:0});lens7.add(free([-40,-560,620,60],c=>{c.save();c.rotate(-.72);gild(c,G.rrect(LR-4,-15,60,30,5),{color:'#ffe08a',to:'#9a6018',lift:0,w:1.6});plank(c,G.add(G.rrect(LR+50,-25,360,50,22)),'#8c3f2a','#3d150c',17,{lift:4,step:4});cut(c,G.rrect(LR+70,-17,300,8,4),{color:'#ffd8c0',a:.4,lift:0,rim:0,tex:0});gild(c,G.rrect(LR+44,-27,22,54,5),{color:'#ffe08a',to:'#9a6018',lift:4,w:1.4});c.restore()},{lift:28,res:1,tex:.1}),
 S.dyn((c,t)=>{const lx=lens7.get('x',t)-FX,ly=lens7.get('y',t)-FY,z=1.85,a=-1.6*Math.PI/180,u=film7.get('a',t);c.save();c.beginPath();c.arc(0,0,LR+3,0,7);c.clip();c.fillStyle='#0a0e15';c.fillRect(-LR-4,-LR-4,2*LR+8,2*LR+8);c.save();c.scale(z,z);c.translate(-lx,-ly);c.rotate(a);c.globalAlpha=u;c.drawImage(radio(),-RW*FK/2,-RH*FK/2,RW*FK,RH*FK);c.restore();
  c.fillStyle=lin(c,-LR,-LR,LR,LR,'rgba(255,255,255,.34)',[.32,'rgba(255,255,255,.04)'],[.7,'rgba(140,190,255,.02)'],[1,'rgba(180,214,255,.2)']);c.fillRect(-LR,-LR,2*LR,2*LR);c.fillStyle=rad(c,0,0,LR*.7,LR,'rgba(0,0,0,0)',[1,'rgba(2,6,20,.62)']);c.fillRect(-LR,-LR,2*LR,2*LR);c.restore()},{}),
 free([-LR-34,-LR-34,LR+34,LR+34],c=>{brass(c,G.add(G.ellipse(0,0,LR+25),G.ellipse(0,0,LR)),{lift:0,w:2.4});for(let i=0;i<60;i++){const a=i/60*TAU;lines(c,[[[Math.cos(a)*(LR+15),Math.sin(a)*(LR+15)],[Math.cos(a)*(LR+22),Math.sin(a)*(LR+22)]]],{color:'#6b3d0c',w:2,a:.5})}cut(c,G.strip([[-LR*.74,-LR*.5],[-LR*.88,-4],[-LR*.76,LR*.42]],t=>1+8*Math.sin(Math.PI*t)),{color:'#ffffff',a:.5,lift:0,rim:0,tex:0})},{lift:26,res:1.3,tex:.06}));
// the crown on the ledge, in the dark
const CRP=[866,1304],cr7=crown({x:CRP[0],y:CRP[1]-1,s:.86,rot:2},1.5),warm7=S.glow({x:CRP[0],y:CRP[1]-130,r:430,color:'#ffc25e',a:0}),cone7=free([540,430,1240,1330],c=>{c.fillStyle=lin(c,900,470,870,1310,'rgba(255,220,140,.0)',[.2,'rgba(255,220,140,.34)'],[1,'rgba(255,214,120,.12)']);path(c,'M930 420 L1010 420 L1120 1310 L640 1310Z');c.fill()},{shadow:0,lift:0,blur:12,res:.5,tex:.05,a:0});
cr7.in.o.lift=3;
// cobwebs, spun while we wait
const WEB=(()=>{const C=[866,1150],hub=[1008,1000],out=[],an=[[1080,760],[930,820],[812,1064],[770,1180],[930,1062],[1010,1130],[1080,1180],[1100,980]];for(const a of an)out.push([hub,a]);for(let k=1;k<=6;k++){const p=an.map(([x,y])=>[lerp(hub[0],x,k/7.4),lerp(hub[1],y,k/7.4)]);const o=[1,2,3,4,5,6,7,0];for(let i=0;i<8;i++){const a=p[i],b=p[(i+1)%8];out.push([a,[(a[0]+b[0])/2+(hub[0]-(a[0]+b[0])/2)*.13,(a[1]+b[1])/2+(hub[1]-(a[1]+b[1])/2)*.13],b])}}for(const[a,b]of[[[700,1300],[752,1160]],[[690,1306],[730,1200]],[[1040,1306],[1002,1200]]])out.push([a,b]);return out})();
const web7=S.dyn((c,t)=>{const h=at('b7','hold')-.2,u=clamp((t-h)/(at('b7','worked')-h)),z=clamp((t-at('b7','advises')-.28)/.22);if(z>=1)return;const n=WEB.length*u;c.save();c.lineCap='round';WEB.forEach((q,i)=>{const k=clamp(n-i);if(k<=0)return;c.strokeStyle=`rgba(214,226,246,${(i<8?.8:.62)*(1-z)})`;c.lineWidth=i<8?2:1.5;c.beginPath();const m=z*z*60*((i%5)-2);c.moveTo(q[0][0]+m,q[0][1]+z*z*90);if(q.length>2){if(k>=1)c.quadraticCurveTo(q[1][0]+m,q[1][1]+z*z*150,q[2][0]+m,q[2][1]+z*z*90);else c.lineTo(lerp(q[0][0],q[2][0],k),lerp(q[0][1],q[2][1],k))}else c.lineTo(lerp(q[0][0],q[1][0],k)+m,lerp(q[0][1],q[1][1],k)+z*z*60);c.stroke()});c.restore()},{});
const spid=free([-52,-44,52,46],c=>{const L=[];for(const d of[-1,1])for(let i=0;i<4;i++){const a=-.9+i*.55;L.push([[d*8,-2+i*3],[d*(26+i%3*3),-22+i*13],[d*(38+(i%2)*6),2+i*12-(i<2?14:0)]])}lines(c,L.map(p=>G.smooth(p,false)[0]),{color:'#0c0a12',w:4,a:1});gild(c,G.ellipse(0,12,17,21),{color:'#4a3f58',to:'#14101c',lift:4,sc:'0,0,10',hc:'220,210,255',lc:'0,0,0',w:1.4});gild(c,G.ellipse(0,-10,11,10),{color:'#5b4e6b',to:'#1c1626',lift:3,sc:'0,0,10',hc:'220,210,255',lc:'0,0,0',w:1});for(const x of[-4,4]){c.fillStyle='#ffd56a';c.beginPath();c.arc(x,-13,2.2,0,7);c.fill()}},{lift:8,res:1.6,tex:.1,px:0,py:0,s:.9}),thr7=S.dyn((c,t)=>{const y=spid.get('y',t);c.strokeStyle='rgba(214,226,246,.8)';c.lineWidth=1.8;c.beginPath();c.moveTo(1000,520);c.lineTo(spid.get('x',t),y-16);c.stroke()},{});
const near7=free([-160,1260,1240,1480],c=>{cut(c,'M-160 1330 C60 1312 300 1334 620 1326 C900 1320 1100 1330 1240 1322 L1240 1480 L-160 1480Z',{color:'#141a30',to:'#05070f',lift:0,rim:1.6});},{blur:4,lift:30,res:.5,tex:.1});
// behind the risen crown: a sunburst cut from two sheets of card, night blue under bronze
const burst7=(n,off,A,Z,w)=>free([-820,-820,820,820],c=>{for(let i=0;i<n;i++){const a=(i+off)/n*TAU,d=TAU/n*w,m=1+.22*Math.sin(i*2.4+off*9);gild(c,[[pol(90,a-d*.8*m),pol(820,a-d*m),pol(820,a+d*m),pol(90,a+d*.8*m)]],{color:A,lift:11,rough:1.2,w:1.8,tex:.34,sc:'14,8,20',hc:'255,236,180',lc:'60,26,4',paint:q=>{q.fillStyle=rad(q,0,0,170,700,A,[.5,mix(A,Z,.55)],[1,Z]);q.fillRect(-820,-820,1640,1640)}})}},{x:548,y:968,lift:0,shadow:0,res:.62,tex:.14}),
 rays7=[burst7(15,0,'#3f5590','#121a3a',.25),burst7(15,.5,'#dc9628','#5f3512',.17)];
g7.add(halo7,box7,off7,film7,cone7,...rays7,warm7,cr7,web7,thr7,spid,lens7,near7);
{const dn=at('b7',"don't"),ho=at('b7','hold'),ju=at('b7','just'),se=at('b7','see'),iff=at('b7','if'),ro=at('b7','root'),wk7=at('b7','worked'),aa=at('b7','AAE'),ad=at('b7','advises'),ag=at('b7','against'),w=T7-.36;
 // the empty page is torn off; under it, the dark room
 g7.t0=w-.02;page6.to(w,{rot:-34,x:-420,y:-260},.44,'in');pencil.to(w,{x:'+=700',y:'+=300'},.32,'in');near6.to(w+.1,{y:'+=200'},.3,'in');g6.t1=w+.46;S.sfx(w,'tear',.9);
 const A=f2s(-108,322),Z=f2s(118,316);lens7.k.x=[{t:-1e9,d:0,a:Z[0]+250,b:Z[0]+250,e:E.lin}];lens7.k.y=[{t:-1e9,d:0,a:Z[1]-190,b:Z[1]-190,e:E.lin}];
 lens7.set(-1,{s:1.12}).to(w+.3,{x:Z[0],y:Z[1],s:1},.75,'soft').to(ju,{x:Z[0]-26,y:Z[1]-60},.5,'sine').to(se-.12,{x:A[0],y:A[1]},.7,'io').to(iff+.1,{x:A[0]+12,y:A[1]-10},.5,'sine').to(ro,{x:Z[0]-6,y:Z[1]+4},.62,'io').to(wk7-.16,{x:A[0]-4,y:A[1]+4,s:1.08},.5,'io');S.sfx(se-.05,'slide',.4);S.sfx(ro+.1,'slide',.4);
 // the crown wants to go; it is held
 cr7.set(-1,{shade:.5});for(const n of[cr7.in,cr7.out])n.set(-1,{shade:.5});cr7.to(dn-.05,{rot:-4,y:'-=16'},.14,'out').to(dn+.1,{rot:2,y:'+=16'},.4,'spring').to(ho-.05,{rot:6,y:'-=12'},.12,'out').to(ho+.08,{rot:2,y:'+=12'},.4,'spring');
 spid.k.x=[{t:-1e9,d:0,a:1000,b:1000,e:E.lin}];spid.k.y=[{t:-1e9,d:0,a:470,b:470,e:E.lin}];spid.to(ho-.1,{y:880},1.6,'soft').to(iff,{y:930},1.4,'sine').to(ad-.05,{y:470},.4,'in');spid.sway({rot:7,period:1.7});
 // advice: the box goes dark, the light goes to the crown
 lens7.to(aa-.1,{x:'+=60',y:'-=30',s:1.02},.5,'sine').to(ad-.1,{x:'-=760',y:'-=120',rot:-30},.42,'in');lens7.t1=ad+.4;
 const sw=ad+.06;off7.to(sw,{a:.92},.08,'lin').to(sw+.08,{a:.5},.05,'lin').to(sw+.13,{a:1},.1,'lin');halo7.to(sw,{a:0},.2,'lin');film7.to(sw,{shade:.72},.16,'lin');box7.to(sw,{shade:.6},.16,'lin');S.sfx(sw,'tick',1);
 cone7.to(sw+.12,{a:1},.22,'out');warm7.to(sw+.12,{a:.75},.25,'out');for(const n of[cr7.in,cr7.out])n.to(sw+.12,{shade:0},.2,'out');
 const gx=ad+.3;cr7.to(gx,{y:1150,x:548,s:1.62,rot:-5},.62,'back').to(gx+.7,{rot:3},.9,'sine');cone7.to(gx-.02,{a:0},.2,'in');warm7.to(gx,{x:548,y:950,s:1.35,a:.62},.5,'io');near7.to(gx,{y:'+=0'},.1);rays7.forEach((n,i)=>{n.t0=gx+.14;n.set(-1,{s:.04,rot:-46+i*22}).to(gx+.14+i*.05,{s:1.02,rot:0},.5,'soft').to(gx+.66+i*.05,{s:1.06,rot:i?9:5},1.5,'lin')});S.sfx(gx+.02,'snip',.7);S.sfx(gx+.1,'whoosh',.6);
 film7.to(ag-.14,{y:'+=860',rot:12},.5,'in');film7.t1=ag+.4;S.sfx(ag-.1,'flip',.6);g7.t1=B.b8.t0-.44}

// ---------- b8: the chamber. Through the microscope, straight down into the open tooth: the core goes in, sheet on sheet ----------
const T8=B.b8.t0,T9=B.b9.t0,OP8=T8-.5,g8=S.group({x:540,y:958,px:0,py:0,order:29}),R8=478,HOME=[690,790]; // HOME: the core of the tooth in the next picture
const OC=G.smooth([[-452,-190],[-414,-332],[-262,-408],[-76,-396],[76,-414],[238,-400],[392,-314],[470,-138],[466,50],[414,238],[284,358],[112,398],[-74,390],[-250,404],[-396,328],[-466,150],[-476,-24]]);
const CV=[[-232,-150],[-92,-172],[88,-140],[196,-54],[200,56],[96,146],[-84,178],[-226,160],[-262,6]],cavS=k=>G.smooth(CV.map(([x,y])=>[-20+(x+20)*k,y*k]));
// cusps as relief maps; each is cut in five heights
const CUSP=[[-300,-262,[[-440,-190],[-400,-318],[-262,-392],[-96,-382],[-78,-262],[-104,-196],[-230,-176],[-300,-120],[-430,-110]]],[128,-274,[[-60,-384],[78,-400],[232,-386],[372,-306],[430,-180],[330,-118],[214,-120],[106,-176],[-40,-206],[-62,-290]]],[396,34,[[448,-140],[456,40],[420,186],[326,170],[236,92],[226,-30],[258,-98],[350,-128]]],[204,296,[[402,218],[284,342],[112,384],[38,372],[34,272],[62,206],[150,160],[228,120],[312,184]]],[-210,304,[[10,376],[-76,376],[-248,390],[-384,318],[-450,166],[-440,60],[-310,58],[-262,150],[-196,200],[-120,214],[-6,196],[16,290]]]];
const occl=c=>{gild(c,OC,{color:'#efdcb2',to:'#b4884a',lift:0,rough:1,sc:'60,34,10',hc:'255,253,240',lc:'110,74,30',w:3,tex:.2,paint:q=>{
   for(const[cx,cy,p]of CUSP){const L=G.smooth(p);[[0,'#f3e2ba'],[.17,'#f8ebcc'],[.34,'#fcf3de'],[.52,'#fff9ec'],[.72,'#ffffff']].forEach(([t,k],j)=>gild(q,L.map(o=>o.map(([x,y])=>[lerp(x,cx,t),lerp(y,cy,t)])),{color:k,to:mix(k,'#c39a55',.66-j*.09),lift:j?7:10,rough:.9,sc:'74,44,14',sa:.55,hc:'255,255,248',lc:'142,104,52',lo:.4,w:1.8,tex:.16}))}
   // fine side grooves, scratched in
   lines(q,[G.smooth([[-84,-392],[-70,-300],[-74,-214],[-92,-184]],false)[0],G.smooth([[24,386],[20,290],[30,214],[62,164]],false)[0],G.smooth([[464,-140],[390,-130],[300,-112],[216,-60]],false)[0],G.smooth([[420,214],[330,184],[240,116],[206,70]],false)[0],G.smooth([[-462,-40],[-380,-28],[-268,-12]],false)[0]],{color:'#7a4d18',w:5,a:.6,emboss:.5,taper:.6});
   q.fillStyle=rad(q,-140,-190,60,620,'rgba(255,250,226,.34)',[.5,'rgba(255,240,200,0)'],[1,'rgba(60,30,6,.42)']);q.fillRect(-500,-440,1000,880)}});
 // the access: enamel edge, then dentin going down in steps to the floor of the chamber
 [['#fffdf6','#ecd9ae'],['#f8e3b4','#dcb878'],['#efcf90','#cf9f5c'],['#e2b56f','#b98548'],['#d09a56','#9c6a35'],['#b98046','#80522a']].forEach(([k,z],i)=>pit(c,cavS(1-i*.07),{color:k,to:z,depth:13,sha:.62,paint:q=>{if(i<1)return;for(let a=0;a<110;a++){const u=a/110*TAU+i*.02;q.strokeStyle='rgba(110,66,24,.17)';q.lineWidth=1.2;q.beginPath();q.moveTo(-20+Math.cos(u)*90,Math.sin(u)*70);q.lineTo(-20+Math.cos(u)*330,Math.sin(u)*250);q.stroke()}}}));
 // the floor, darker, with the grooves that lead from opening to opening
 pit(c,cavS(.6),{color:'#a87a4c',to:'#6a472a',depth:14,sha:.75,lip:'rgba(255,226,180,.7)',paint:q=>{const f=noise1(7);for(let k=0;k<9;k++)lines(q,[[...Array(18)].map((_,j)=>[-180+j*18,-110+k*26+f(j*.5+k*4)*9])],{color:'#5c3a1c',w:1.2,a:.3});lines(q,[G.smooth([[-98,-44],[-62,-18],[-36,2],[10,3],[58,2]],false)[0],G.smooth([[-100,50],[-66,22],[-36,2]],false)[0],G.smooth([[-98,-44],[-112,2],[-100,50]],false)[0]],{color:'#3a200e',w:8,a:.85,emboss:.5});q.fillStyle=rad(q,-20,0,20,170,'rgba(255,214,150,.26)',[1,'rgba(40,18,6,.4)']);q.fillRect(-260,-190,480,380)}});
 for(const[x,y,rx,ry]of[[-98,-44,27,24],[-100,50,28,25],[60,2,28,39]]){pit(c,G.ellipse(x,y,rx+9,ry+9),{color:'#5a3518',to:'#2c1606',depth:7,sha:.8,lip:'rgba(255,226,180,.8)'});gild(c,G.ellipse(x,y,rx+3,ry+3),{color:'#fff3df',to:'#d8c09a',lift:2,w:1});gild(c,G.ellipse(x,y,rx,ry),{color:'#ff9f58',to:'#d4551a',lift:3,sc:'90,24,0',hc:'255,236,210',lc:'130,40,6',w:1.6,tex:.2,paint:q=>{for(let k=0;k<3;k++)lines(q,[[...G.ellipse(x+2,y+2,rx*(.76-k*.22),ry*(.76-k*.22))[0]]],{color:'#a8431a',w:1.2,a:.4});cut(q,G.ellipse(x-rx*.36,y-ry*.4,rx*.24,ry*.15),{color:'#fff6ea',a:.9,lift:0,rim:0,tex:0})}})}};
const chamb=free([-500,-440,500,440],occl,{lift:30,res:1.15,tex:.12});
// rubber dam, stretched, and the clamp that holds it
const dam8=free([-700,-640,700,640],c=>{cut(c,[G.rect(-700,-640,1400,1280)[0]],{color:'#2f86a6',to:'#124a68',lift:0,rim:0,rough:0,paint:q=>{q.fillStyle=rad(q,-160,-220,80,820,'rgba(150,226,240,.5)',[.5,'rgba(60,150,180,.1)'],[1,'rgba(2,20,40,.5)']);q.fillRect(-700,-640,1400,1280);const r=rng(5);
   for(let i=0;i<64;i++){const a=i/64*TAU+r()*.07,R0=452+r()*14,R1=R0+90+r()*170,w=.014+r()*.018,x=1.05,y=.9;const p=[[Math.cos(a-w)*R1*x,Math.sin(a-w)*R1*y],[Math.cos(a)*R0*x,Math.sin(a)*R0*y],[Math.cos(a+w)*R1*x,Math.sin(a+w)*R1*y]];fill(q,[p],i%2?'rgba(4,30,50,.45)':'rgba(180,240,248,.4)')}}});
  cut(c,[T.G.offset(OC,36)[0]],{color:'#43a3bf',to:'#1a5b78',lift:10,rough:1,rim:2.2});cut(c,[T.G.offset(OC,18)[0]],{color:'#1d5a74',to:'#0b3044',lift:7,rough:1,rim:1.4});shade(c,20,20,560,.42,.9)},{shadow:0,lift:0,res:.75,tex:.3});
const jaws8=free([-560,-560,560,560],c=>{for(const d of[-1,1]){c.save();c.scale(1,d);steel(c,'M-268 -512 C-130 -546 130 -546 268 -512 L226 -424 C200 -376 156 -360 122 -388 C62 -430 -62 -430 -122 -388 C-156 -360 -200 -376 -226 -424Z',{lift:16,paint:q=>{q.fillStyle=lin(q,-250,0,250,0,'rgba(255,255,255,.7)',[.2,'rgba(140,164,200,.1)'],[.45,'rgba(255,255,255,.6)'],[.7,'rgba(60,84,124,.35)'],[1,'rgba(255,255,255,.4)']);q.fillRect(-280,-560,560,220)}});for(const x of[-206,206])hole(c,G.ellipse(x,-470,20),{color:'#1b4d66',to:'#0a2434',depth:6,lip:'rgba(255,255,255,.95)'});c.restore()}},{lift:20,res:.95,tex:.08});
// five sheets of core, whiter than the tooth; the last one is carved to carry on the hills of the tooth
const coreK=[['#cfcac0','#a29a8c',.61],['#dcd8d0','#b7b0a3',.7],['#e8e5de','#c9c3b7',.79],['#f3f1ec','#d8d3c8',.88],['#ffffff','#e4e0d6',1.005]],cores=coreK.map(([A,Z,k],i)=>free([-300,-220,250,220],c=>{gild(c,cavS(k),{color:A,to:Z,lift:0,rough:.8,sc:'50,40,30',hc:'255,255,255',lc:'120,108,90',w:2.2,tex:.25,paint:q=>{const f=noise1(i+4);if(i<4)lines(q,[...Array(9)].map((_,n)=>[...Array(26)].map((_,j)=>[-280+j*21,-180+n*44+f(j*.4+n*3)*12])),{color:'#8d8578',w:1.3,a:.24});q.fillStyle=lin(q,-200,-160,160,170,'rgba(255,255,255,.5)',[.5,'rgba(255,255,255,0)'],[1,'rgba(70,58,44,.24)']);q.fillRect(-300,-220,560,440);
   if(i===4)for(const[cx,cy,p]of[[-216,-126,[[-252,-134],[-96,-166],[-18,-152],[-24,-64],[-66,-14],[-180,-8],[-256,-20]]],[110,-112,[[2,-154],[88,-137],[191,-53],[190,-14],[72,-12],[10,-54]]],[136,94,[[197,8],[198,54],[96,142],[20,153],[14,62],[60,14]]],[-196,136,[[2,158],[-84,174],[-224,157],[-256,20],[-176,10],[-66,18],[-6,66]]]]){const L=G.smooth(p);[[0,'#f1efe9'],[.2,'#f8f6f2'],[.4,'#fdfcfa'],[.62,'#ffffff']].forEach(([t,v],j)=>gild(q,L.map(o=>o.map(([x,y])=>[lerp(x,cx,t),lerp(y,cy,t)])),{color:v,to:mix(v,'#b0a898',.42-j*.09),lift:j?6:7,rough:.8,sc:'70,58,44',sa:.5,hc:'255,255,255',lc:'132,120,100',lo:.35,w:1.5,tex:.15}))}}})},{lift:9,res:1.15,tex:.1}));
// the plugger that packs it, and the curing light
const plug8=free([-60,-60,820,700],c=>{c.rotate(.66);steel(c,'M-34 -26 C-40 -10 -40 10 -34 26 L18 30 C60 22 84 18 130 20 C210 26 250 34 330 36 L330 -36 C250 -34 210 -26 130 -20 C84 -18 60 -22 18 -30Z',{lift:0,paint:q=>{q.fillStyle=lin(q,0,-36,0,36,'rgba(255,255,255,.9)',[.4,'rgba(170,190,220,.1)'],[1,'rgba(20,34,70,.6)']);q.fillRect(-50,-50,420,100)}});gild(c,G.rrect(322,-44,520,88,30),{color:'#d9563e',to:'#7c2418',lift:5,sc:'30,4,0',hc:'255,220,206',lc:'70,10,4',w:2.4,paint:q=>{for(let i=0;i<14;i++)lines(q,[[[350+i*14,-44],[350+i*14,44]]],{color:'#5e150c',w:4,a:.6});cut(q,G.rrect(330,-34,480,12,6),{color:'#ffe4d8',a:.6,lift:0,rim:0,tex:0})}})},{lift:52,res:.95,tex:.08,px:0,py:0});
const on8=t=>{const v=at('b8','visit');return clamp((t-v+.04)/.1)*clamp((v+.78-t)/.22)*(.92+.08*Math.sin(t*70))};
const blue8=S.dyn((c,t)=>{const u=on8(t);if(u<=0)return;c.save();c.globalCompositeOperation='multiply';c.fillStyle=rad(c,-20,0,150,560,`rgba(120,180,255,${.75*u})`,[.55,`rgba(44,96,236,${.88*u})`],[1,`rgba(14,30,120,${.92*u})`]);c.fillRect(-560,-560,1120,1120);c.globalCompositeOperation='screen';c.fillStyle=rad(c,-20,6,20,330,`rgba(190,230,255,${.9*u})`,[.3,`rgba(70,150,255,${.62*u})`],[1,'rgba(20,60,255,0)']);c.fillRect(-560,-560,1120,1120);c.restore()},{}),tip8=free([-700,-640,60,70],c=>{c.rotate(.74);gild(c,'M-20 -46 C10 -40 10 40 -20 46 L-150 58 L-820 74 L-820 -74 L-150 -58Z',{color:'#3a4560',to:'#0f1526',lift:0,sc:'0,0,14',hc:'190,206,236',lc:'0,0,10',w:2.6,paint:q=>{for(const x of[-150,-172,-420])lines(q,[[[x,-80],[x,80]]],{color:'#05070f',w:5,a:.7,emboss:.4});cut(q,G.rrect(-800,-44,620,14,6),{color:'#c4d4f4',a:.35,lift:0,rim:0,tex:0})}});cut(c,G.ellipse(-12,0,15,42),{color:'#e8f6ff',to:'#79c0ff',lift:0,rim:1})},{lift:50,res:.9,tex:.08,px:0,py:0});
const gl8=S.dyn((c,t)=>{const u=clamp((t-at('b8','possible')+.1)/.62);if(u<=0||u>=1)return;inside(c,cavS(1),q=>{q.globalCompositeOperation='screen';const x=lerp(-420,360,E.io(u));q.fillStyle=lin(q,x-70,-60,x+70,60,'rgba(255,244,210,0)',[.5,'rgba(255,248,224,.85)'],[1,'rgba(255,244,210,0)']);q.fillRect(-300,-220,560,440)})},{});
g8.add(dam8,jaws8,chamb,...cores,gl8,blue8,plug8,tip8);
{const bu=at('b8','Build'),up=at('b8','up'),to=at('b8','tooth'),sa=at('b8','same'),vi=at('b8','visit'),C0=[548,960],w=OP8-.32,E9=T9-.42;
 const rad8=t=>{if(t<OP8)return null;const o=lerp(0,R8,E.soft(clamp((t-OP8)/.42))),q=E.io(clamp((t-E9)/.6));return q>=1?null:lerp(o,0,q)},pos8=t=>{const q=E.io(clamp((t-E9)/.6));return[lerp(540,HOME[0],q),lerp(958,HOME[1],q)]};
 // the field narrows on the crown, goes dark, and opens on the tooth; at the end it shrinks into the core of the next picture
 S.dyn((c,t)=>{let R,x=C0[0],y=C0[1];if(t<OP8)R=lerp(1250,0,E.in(clamp((t-w)/.3)));else{R=rad8(t);[x,y]=pos8(t);if(R===null)return}const out=E.io(clamp((t-E9)/.46)),ring=()=>{c.moveTo(x+R,y);c.arc(x,y,R,0,TAU);c.closePath()};c.save();c.globalAlpha=1-out;c.beginPath();c.rect(-300,200,1700,1500);if(R>1)ring();c.fillStyle='#04060d';c.fill('evenodd');c.restore();if(t>OP8&&R>3){const k=R/R8;c.save();c.beginPath();c.arc(x,y,R+16*k,0,TAU);c.closePath();ring();c.fillStyle=lin(c,x-R,y-R,x+R,y+R,'#6d7fa4','#1b2540',[1,'#46567a']);c.fill('evenodd');c.strokeStyle=lin(c,x-R,y-R*.8,x+R*.5,y+R*.5,'rgba(226,238,255,.85)','rgba(226,238,255,0)');c.lineWidth=1.8;c.beginPath();c.arc(x,y,R+16*k,0,TAU);c.stroke();c.strokeStyle='rgba(214,152,52,.9)';c.lineWidth=2.4;c.beginPath();c.arc(x,y,R+7*k,0,TAU);c.stroke();c.fillStyle=rad(c,x,y,R*.74,R,'rgba(4,6,13,0)',[1,'rgba(4,6,13,.62)']);c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
   // the reticle of the eyepiece
   c.strokeStyle='rgba(8,14,30,.5)';c.lineWidth=2;c.beginPath();for(let i=0;i<72;i++){const a=i/72*TAU,l=i%6?12:24;c.moveTo(x+Math.cos(a)*(R-5*k),y+Math.sin(a)*(R-5*k));c.lineTo(x+Math.cos(a)*(R-(5+l)*k),y+Math.sin(a)*(R-(5+l)*k))}c.stroke();c.restore()}},{order:30,t0:w,t1:T9+.2});
 through(t=>{const R=rad8(t);return R===null||R<2?null:G.ellipse(...pos8(t),R)},{order:29,t0:OP8,t1:T9+.2},g8);
 S.cam.to(T7-.3,{s:1,x:0,y:0},.5,'io');S.sfx(w+.02,'whoosh',.5);S.sfx(OP8+.05,'pop',.4);
 g8.set(-1,{s:1.02,rot:-7}).to(OP8,{s:.86,rot:-3},.7,'soft').to(OP8+.75,{s:.92,rot:1},E9-OP8-.75,'sine').to(E9,{x:HOME[0],y:HOME[1],s:.3},.6,'io');
 // sheet on sheet
 const tt=[up-.02,(up+to)/2+.02,to,at('b8','at'),sa];plug8.set(-1,{x:640,y:560,lift:70});plug8.to(bu-.05,{x:210,y:190},.4,'out');
 cores.forEach((n,i)=>{const t=tt[i]-.16;n.from(t,{s:1.42,lift:90},.2,'in');n.to(t+.2,{s:.985},.06,'out').to(t+.26,{s:1},.2,'spring');S.sfx(t+.18,i<4?'tap':'thud',.8);const q=[[-60,-20],[40,20],[-90,40],[60,-30],[-10,10]][i];plug8.to(t+.04,{x:q[0],y:q[1]},.18,'in').to(t+.25,{x:q[0]+150,y:q[1]+130},.18,'out')});
 plug8.to(sa+.16,{x:700,y:620},.32,'in');plug8.t1=sa+.6;
 tip8.set(-1,{x:-560,y:-520});tip8.t0=sa+.06;tip8.to(sa+.08,{x:-118,y:-104},.32,'soft').to(vi+.78,{x:-640,y:-580},.36,'in');tip8.t1=vi+1.2;S.sfx(vi-.02,'tick',.9)}

// ---------- b9: the seat. The same tooth in section, cut for a crown: root canal, core, crown, one above the other ----------
const g9=S.group({order:24,t0:T9-.5}),X9=690,Y9=965,S9=1.06;
const OUTM=sh(D.lowerMolar)[0].slice(131); // the root part of the outline, from neck to neck
const PREP=[[-122,-62],[-119,-80],[-115,-98],[-111,-160],[-106,-222],[-97,-248],[-76,-261],[-44,-256],[-14,-245],[16,-245],[48,-256],[80,-262],[100,-249],[108,-223],[113,-160],[119,-96],[124,-76],[127,-58]];
const BODY=[...G.smooth(PREP,false)[0],...OUTM],GP9=['M-81 -46 C-92 -26 -96 -10 -100 6 C-110 58 -118 110 -119 164 C-118 220 -112 268 -106 300 C-104 268 -104 220 -99 166 C-95 112 -83 62 -68 14 C-62 -10 -56 -28 -50 -44 C-60 -40 -72 -40 -81 -46Z','M83 -46 C92 -26 97 -14 102 6 C114 58 124 110 125 164 C126 220 122 268 119 298 C115 268 113 220 106 166 C100 112 86 62 70 14 C64 -12 58 -28 52 -44 C62 -40 74 -40 83 -46Z'];
const band=(c,pts,w,col,sh2=.4)=>{const m=c.getTransform(),k=Math.hypot(m.a,m.b)||1;c.save();c.lineJoin='round';c.shadowColor=`rgba(58,26,4,${sh2})`;c.shadowBlur=6*k;c.shadowOffsetX=1.4*k;c.shadowOffsetY=2.4*k;path(c,[pts]);c.strokeStyle=col;c.lineWidth=w*2;c.stroke();c.restore();c.save();path(c,[pts]);c.strokeStyle='rgba(255,250,226,.5)';c.lineWidth=w*2+1.6;c.globalCompositeOperation='destination-over';c.restore()};
const sect9=c=>{gild(c,[BODY],{color:'#fae7bd',to:'#dba963',lift:0,rough:.4,sc:'60,30,8',hc:'255,253,238',lc:'120,74,24',w:2.4,tex:.22,paint:q=>{
   // tubules run from the pulp space to the outer face, with the slight S that dentin shows
   const near=[...sh(CAV)[0],...sh(GP9[0])[0],...sh(GP9[1])[0]],L=[];let pr=null;for(const p of BODY){if(pr&&Math.hypot(p[0]-pr[0],p[1]-pr[1])<4.6)continue;pr=p;let b=near[0],d=1e9;for(const v of near){const e=Math.hypot(v[0]-p[0],(v[1]-p[1])*1.35);if(e<d){d=e;b=v}}const nx=-(b[1]-p[1]),ny=b[0]-p[0],z=Math.hypot(nx,ny)||1;L.push(G.smooth([p,[lerp(p[0],b[0],.33)+nx/z*5,lerp(p[1],b[1],.33)+ny/z*5],[lerp(p[0],b[0],.67)-nx/z*5,lerp(p[1],b[1],.67)-ny/z*5],b],false)[0])}
   lines(q,L.filter((_,i)=>i%2),{color:'#a8692a',w:1.5,a:.42});lines(q,L.filter((_,i)=>!(i%2)),{color:'#fff6da',w:1.4,a:.5});
   // cementum: two thin sheets round the root
   q.save();q.beginPath();q.rect(-240,-50,480,420);q.clip();band(q,BODY,11,'#dba968',.45);band(q,BODY,5,'#f3d29a',.4);q.restore();
   q.fillStyle=rad(q,0,-60,40,330,'rgba(255,250,222,.42)',[.55,'rgba(255,238,196,.05)'],[1,'rgba(120,62,14,.36)']);q.fillRect(-220,-290,440,650)}});
 // gutta-percha
 GP9.forEach((g,i)=>{pit(c,g,{color:'#8a3d14',to:'#5e2508',depth:5,sha:.6,lip:'rgba(255,240,206,.9)'});gild(c,T.G.offset(sh(g),-2.4),{color:'#ff9d54',to:'#cf4f17',lift:3,rough:.2,sc:'70,16,0',hc:'255,232,204',lc:'120,30,4',w:1.6,tex:.2,paint:q=>{const s=i?1:-1;lines(q,[G.smooth([[s*62,-40],[s*82,20],[s*102,90],[s*112,170],[s*113,262]],false)[0],G.smooth([[s*76,-40],[s*96,30],[s*112,110],[s*119,200]],false)[0]],{color:'#9c3408',w:1.8,a:.6});cut(q,G.strip([[s*70,-34],[s*88,24],[s*104,90],[s*111,160]],t=>1+3.4*Math.sin(Math.PI*t)),{color:'#ffe9d2',a:.75,lift:0,rim:0,tex:0})}})});
 // the core, still in the sheets it was built from
 inside(c,[BODY],q=>{pit(q,CAV,{color:'#b98a4c',to:'#7c5228',depth:9,sha:.7,lip:'rgba(255,248,226,.9)'});inside(q,CAV,z=>{const f=noise1(12);[[-30,'#e0d9cb','#c2b8a5'],[-92,'#e9e4d9','#cfc7b7'],[-134,'#f1ede5','#dad4c7'],[-176,'#f9f7f2','#e6e1d6'],[-216,'#ffffff','#f0ece3']].forEach(([y,A,Z],i)=>{const p=[];for(let x=-130;x<=130;x+=8)p.push([x,y+f(x/38+i*5)*7+x*x*.0009*(i%2?1:-1)]);const top=i<4?-330:-330;gild(z,[[...p.reverse(),[-130,top],[130,top]]],{color:A,to:Z,lift:5,rough:.4,sc:'50,40,30',sa:.55,hc:'255,255,255',lc:'120,108,90',w:1.5,tex:.25})});z.fillStyle=lin(z,-90,-280,100,-60,'rgba(255,255,255,.45)',[.5,'rgba(255,255,255,0)'],[1,'rgba(96,70,36,.2)']);z.fillRect(-130,-330,260,330)});
   q.save();path(q,CAV);q.strokeStyle='rgba(110,64,20,.55)';q.lineWidth=2;q.stroke();q.restore()})};
const tooth9=free([-190,-290,190,350],sect9,{lift:9,res:1.7,tex:.06});
// the crown, sawn through: a thick gold shell in front, the far wall of the hollow behind the tooth
const RIMO=(()=>{const o=sh(CRN)[0];let j=0,b=1e9;o.forEach(([x,y],i)=>{const d=Math.hypot(x-132,y+60);if(d<b){b=d;j=i}});return o.slice(0,j+1)})(),INN=T.G.offset([G.smooth(PREP,false)[0]],3.4)[0],SHELL=[...RIMO,...INN.slice().reverse()];
const cast9=c=>gild(c,[SHELL],{color:'#f7c444',to:'#b8741a',lift:0,rough:.3,w:2.4,hi:.9,lo:.6,tex:.06,paint:q=>{
  q.fillStyle=lin(q,-196,-300,190,-70,'#ffe48c',[.16,'#fbc93c'],[.42,'#e99f1c'],[.6,'#ffd35c'],[.78,'#c47a12'],[1,'#8d520d']);q.fillRect(-220,-330,440,300);
  // the grain of the casting: sheets that follow the outer face
  [[62,'#b56e0e'],[47,'#cf8816'],[33,'#e8a524'],[20,'#f9c23e'],[8,'#ffdc74']].forEach(([w,k])=>{q.save();q.globalAlpha=.86;band(q,[...RIMO,[132,60],[-131,60]],w,k,.5);q.restore();q.save();path(q,[[...RIMO,[132,60],[-131,60]]]);q.restore()});
  foil(q,-210,-320,420,270,{angle:-30,a:.3});
  // the inner face turns dark, then catches a thin light
  band(q,[...INN,[131,60],[-126,60]],7,'#7a430c',.6);q.save();path(q,[[...INN,[131,60],[-126,60]]]);q.strokeStyle='rgba(255,236,160,.85)';q.lineWidth=5;q.stroke();q.restore();
  cut(q,G.strip([[-184,-246],[-189,-212],[-178,-172],[-154,-130]],t=>1.5+8*Math.sin(Math.PI*t)),{color:'#fffdf0',lift:1,a:.95,rim:0,tex:0});cut(q,G.strip([[-164,-284],[-140,-301],[-112,-303]],t=>1+7*Math.sin(Math.PI*t)),{color:'#fffef6',lift:1,rim:0,tex:0});cut(q,G.strip([[-18,-291],[6,-304],[32,-300]],t=>1+6*Math.sin(Math.PI*t)),{color:'#fffef6',lift:1,rim:0,tex:0});cut(q,G.strip([[104,-281],[128,-292],[150,-290]],t=>1+5*Math.sin(Math.PI*t)),{color:'#fff3cf',lift:1,a:.9,rim:0,tex:0})}});
const wall9=c=>gild(c,CRN,{color:'#8a5414',to:'#4b2608',lift:0,rough:.3,w:1.4,hi:.3,tex:.2,paint:q=>{q.fillStyle=rad(q,-10,-120,20,190,'rgba(255,186,84,.5)',[.6,'rgba(120,64,14,.2)'],[1,'rgba(30,12,0,.7)']);q.fillRect(-220,-330,440,300);for(let i=0;i<9;i++)lines(q,[G.smooth([[-150,-250+i*21],[0,-240+i*21],[150,-250+i*21]],false)[0]],{color:i%2?'#e3a03a':'#2c1303',w:2,a:.4})}});
const c9f=free([-204,-322,204,-48],cast9,{lift:15,res:1.7,tex:0}),c9b=free([-204,-322,204,-48],wall9,{lift:6,res:1,tex:.1});
// behind: every ring is a month of thirty days, centred on the tooth. The first glows, the later ones go cold
const C9=[X9,Y9-205*S9],RG9=k=>258+k*92,cell9=(k,i,p=0)=>{const a=i/30*TAU-Math.PI/2,d=TAU/30,g=7/RG9(k),R0=RG9(k)+7+p,R1=RG9(k)+79-p,q=[];for(let j=0;j<=4;j++)q.push([C9[0]+Math.cos(a+g+(d-2*g)*j/4)*R1,C9[1]+Math.sin(a+g+(d-2*g)*j/4)*R1]);for(let j=4;j>=0;j--)q.push([C9[0]+Math.cos(a+g+(d-2*g)*j/4)*R0,C9[1]+Math.sin(a+g+(d-2*g)*j/4)*R0]);return[q]};
const KR=[['#6d5a86','#40345f'],['#4a4f88','#293060'],['#34427c','#1c2450'],['#28366b','#141b40'],['#1e2a56','#0e1430'],['#172246','#0a0f26'],['#111a38','#070b1c']];
const sky9=free([-160,430,1240,1480],c=>{c.fillStyle=rad(c,C9[0],C9[1],150,980,'#f2b45c',[.14,'#c87a4a'],[.3,'#74466a'],[.55,'#2a2a5a'],[1,'#080c1e']);c.fillRect(-160,430,1400,1050);
  for(let k=6;k>=0;k--){const o=G.ellipse(C9[0],C9[1],RG9(k)+88)[0];cut(c,[o],{color:mix(KR[k][0],'#0a0f26',.35),to:mix(KR[k][1],'#05081a',.4),lift:16,rough:.5,rim:1.8,paint:q=>{for(let i=0;i<30;i++)gild(q,cell9(k,i),{color:mix(KR[k][0],'#ffffff',.06*((i*7)%3)),to:KR[k][1],lift:4,rough:.4,sc:'2,4,20',sa:.7,hc:k?'170,190,255':'255,220,190',hi:.4,lc:'4,6,24',lo:.5,w:1.3,tex:.3})}});c.save();c.strokeStyle=k?'rgba(214,152,52,.55)':'rgba(255,214,120,.95)';c.lineWidth=k?2:3.4;c.beginPath();c.arc(C9[0],C9[1],RG9(k)+86,0,7);c.stroke();c.restore()}
  c.fillStyle=rad(c,C9[0],C9[1],60,262,'#ffe2a0',[.5,'#f2ac50'],[1,'#a85c3a']);c.beginPath();c.arc(C9[0],C9[1],258,0,7);c.fill()},{shadow:0,lift:0,z:-200,res:.95,tex:.22});
const days9=S.dyn((c,t)=>{const a=at('b9','within')-.05,b=at('b9','weeks')+.2,u=clamp((t-a)/(b-a));if(u<=0)return;const n=30*u;for(let i=0;i<30;i++){const k=E.out(clamp((n-i)/2));if(k<=0)continue;path(c,cell9(0,i,2));c.globalAlpha=k;c.fillStyle=i%2?'#ffc34f':'#ffd268';c.fill();c.strokeStyle='rgba(255,248,214,.9)';c.lineWidth=2;c.stroke()}c.globalAlpha=1},{z:-200}),lit9=S.glow({x:C9[0],y:C9[1],r:520,color:'#ffb646',a:.2,z:-190});
// the jaw round it: spongy bone, socket, and gum of its own
const jaw9=K.jaw(S,{x:X9,y:Y9,s:S9,pulp:'orange',neighbours:false,seed:9});jaw9.parts.gum.set(-1,{a:0});jaw9.parts.tooth.set(-1,{a:0});jaw9.parts.bone.set(-1,{shade:.3});
const gum9=free([-900,-150,560,110],c=>{const f=wob(31,70,8),top=x=>-40-46*Math.exp(-Math.pow((Math.abs(x)-132)/46,2))*(Math.abs(x)>118?1:.8)+f(x)+Math.pow(Math.abs(x)/420,2)*14,X=[];for(let x=-900;x<=560;x+=8)X.push(x);const bandG=(a,b)=>[[...X.map(x=>[x,top(x)+a]),...X.slice().reverse().map(x=>[x,b(x)])]];
  gild(c,bandG(0,x=>74+9*Math.sin(x/64)),{color:'#d9707f',to:'#8e2f42',lift:0,rough:.5,sc:'50,4,14',hc:'255,214,214',lc:'92,14,30',w:2,tex:.3,paint:q=>{const r=rng(4);for(let i=0;i<34;i++){const x=-880+i*43;lines(q,[G.smooth([[x,80],[x+8,58],[x-4+r()*16,38],[x+r()*20,22]],false)[0]],{color:i%3?'#7c1a2e':'#4f62ae',w:3,a:.6,taper:.8})}}});
  gild(c,bandG(0,x=>top(x)*.2+36+4*Math.sin(x/30)),{color:'#ee9ea7',to:'#c9606f',lift:6,rough:.6,sc:'70,8,20',hc:'255,232,230',lc:'130,30,48',w:1.6,tex:.3,paint:q=>{const r=rng(9);for(let i=0;i<4200;i++){const x=-900+r()*1460,y=-70+r()*110;q.fillStyle='rgba(134,38,58,.3)';q.beginPath();q.ellipse(x,y,1.7,1.3,0,0,7);q.fill();q.fillStyle='rgba(255,236,232,.5)';q.beginPath();q.ellipse(x+.8,y+1.2,1.3,.7,0,0,7);q.fill()}}});
  gild(c,bandG(0,x=>top(x)+17+f(x*1.7)*.2),{color:'#fbc9ca',to:'#eaa0a8',lift:4,rough:.4,sc:'90,14,28',hc:'255,250,246',lc:'170,70,86',w:1.5,tex:.25})},{lift:12,res:1.05,tex:.1});
// the late months
const pd9=[2,3,4].map((n,i)=>padN(n,{x:X9+1000,y:0},1.7)),near9=[free([-160,1230,1240,1480],c=>{cut(c,'M-160 1300 C-40 1290 120 1306 250 1330 C390 1356 560 1362 760 1366 C940 1368 1080 1352 1240 1330 L1240 1480 L-160 1480Z',{color:'#1a1a3c',to:'#070814',lift:0,rim:1.8});cut(c,'M-160 1346 C0 1336 160 1352 330 1372 C500 1388 700 1392 1240 1380 L1240 1480 L-160 1480Z',{color:'#10122c',to:'#05060f',lift:10,rim:1.4})},{blur:2.4,lift:34,res:.55,tex:.12,z:40}),twin(fg1b,{x:1130,y:1440,z:60,lift:46})];
// labels: luggage tags on gold thread
const tag9=(n,A,Z,wd)=>free([-wd-12,-76,30,76],c=>{gild(c,`M${-wd} -52 L${-wd+18} -68 L-44 -68 L0 -26 L0 26 L-44 68 L${-wd+18} 68 L${-wd} 52Z`,{color:'#fffaf0',to:'#ead9b0',lift:0,rough:.6,sc:'50,30,10',hc:'255,255,250',lc:'130,92,40',w:1.6,tex:.3,paint:q=>{q.strokeStyle='rgba(190,60,40,.55)';q.lineWidth=2.2;path(q,`M${-wd+9} -47 L${-wd+22} -58 L-48 -58 L-10 -22 L-10 22 L-48 58 L${-wd+22} 58 L${-wd+9} 47Z`);q.stroke()}});
   gild(c,G.ellipse(-wd+50,0,31),{color:'#de5a40',to:'#a9331f',lift:3,sc:'50,10,0',hc:'255,214,196',lc:'80,12,4',w:1.6,tex:.25});ink(c,String(n),-wd+50,16,46,{color:'#fff8e8',press:0,w:800});
   if(Z){ink(c,A,-wd+96,-6,52,{al:'left',w:800,color:'#13203f'});ink(c,Z,-wd+96,43,43,{al:'left',w:700,color:'#b0321c'})}else ink(c,A,-wd+96,19,54,{al:'left',w:800,color:'#13203f'});
   hole(c,G.ellipse(-24,0,9),{color:'#6a4a1c',to:'#2c1c08',depth:4,lip:'rgba(255,255,250,.9)'});c.save();c.strokeStyle='#d99a33';c.lineWidth=5;c.beginPath();c.arc(-24,0,11,0,7);c.stroke();c.strokeStyle='rgba(255,244,200,.8)';c.lineWidth=1.4;c.beginPath();c.arc(-24.6,-1,12,2.6,5.2);c.stroke();c.restore()},{px:-24,py:0,lift:18,res:1.5,tex:.08});
const t2s=(x,y)=>[X9+x*S9,Y9+y*S9],TG=[[1,'Root canal',null,424,[446,1128],t2s(-109,146)],[2,'Core','same visit',424,[446,920],t2s(-10,-178)],[3,'Crown','within weeks',424,[446,706],t2s(-160,-214)]].map(([n,A,Z,w,p,q])=>{const g=tag9(n,A,Z,w);g.k.x=[{t:-1e9,d:0,a:p[0]+24,b:p[0]+24,e:E.lin}];g.k.y=[{t:-1e9,d:0,a:p[1],b:p[1],e:E.lin}];return{g,p,q}});
const thr9=S.dyn((c,t)=>{for(const{g,q}of TG){if(t<g.t0+.2)continue;const u=E.out(clamp((t-g.t0-.2)/.3)),x=g.get('x',t)-24,y=g.get('y',t),ex=lerp(x,q[0],u),ey=lerp(y,q[1],u);for(const[w,k,d]of[[7,'rgba(20,10,4,.45)',3],[4.6,'#c8892b',0],[1.6,'#ffe9ad',-1]]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y+d);c.quadraticCurveTo((x+ex)/2,(y+ey)/2+14*(1-u*.4)+d,ex,ey+d);c.stroke()}if(u>.9){const v=clamp((u-.9)/.1);c.fillStyle='rgba(20,8,2,.5)';c.beginPath();c.arc(q[0]+2,q[1]+4,13*v,0,7);c.fill();c.fillStyle=rad(c,q[0]-3,q[1]-4,1,14,'#fff3c4','#e2a336',[1,'#8f5a17']);c.beginPath();c.arc(q[0],q[1],12*v,0,7);c.fill()}}},{});
const jw=S.group({x:X9,y:Y9,s:S9,px:0,py:0}),jf=S.group({x:X9,y:Y9,s:S9,px:0,py:0}),pg9=S.group({x:X9,y:Y9,s:S9,px:0,py:0});
jw.add(gum9,c9b,tooth9);jf.add(c9f);pg9.add(...pd9);
const puff9=S.dyn((c,t)=>{const h=at('b9','seat')+.34,u=(t-h)/.5;if(u<=0||u>=1)return;c.save();c.globalCompositeOperation='screen';c.strokeStyle=`rgba(255,220,130,${.8*(1-u)})`;c.lineWidth=16*(1-u)+1;c.beginPath();c.arc(C9[0],C9[1],230+260*E.out(u),0,7);c.stroke();c.restore()},{z:-120});
const glint9=S.dyn((c,t)=>{const h=at('b9','months')+.75,u=clamp((t-h)/1.3);if(u<=0||u>=1)return;const y=c9f.get('y',t);c.save();c.translate(X9,Y9+y*S9);c.scale(S9,S9);path(c,[SHELL]);c.clip();c.globalCompositeOperation='screen';const x=lerp(-330,330,E.io(u));c.fillStyle=lin(c,x-60,-240,x+60,-120,'rgba(255,240,190,0)',[.5,'rgba(255,250,224,.8)'],[1,'rgba(255,240,190,0)']);c.fillRect(-220,-330,440,300);c.restore()},{});
g9.add(sky9,days9,lit9,puff9,jaw9,jw,pg9,jf,glint9,thr9,...TG.map(q=>q.g),...near9);
{const cw=at('b9','crown'),am=at('b9','aim'),se=at('b9','seat'),we=at('b9','weeks'),be=at('b9','before'),wa=at('b9','wait'),bc=at('b9','becomes'),mo=at('b9','months'),nd=at('b9','needs'),both=(t,p,d,e)=>{c9f.to(t,p,d,e);c9b.to(t,p,d,e)};
 S.cam.to(T9-.4,{s:1.05,x:20,y:-20},.1,'lin').to(T9-.3,{s:1,x:0,y:0},1.1,'soft').to(cw,{s:1.018,x:10},B.b9.t1-cw,'sine');
 TG[0].g.from(T9+.12,{x:-60,rot:-10},.42,'back');TG[1].g.from(nd-.22,{x:-60,rot:-10},.42,'back');TG[2].g.from(we-.2,{x:-60,rot:-10},.42,'back');for(const q of TG){q.g.sway({rot:.7,period:3.6,phase:q.p[1]/900});S.sfx(q.g.t0+.05,'slide',.5)}
 // the crown comes in, hangs over the tooth, and goes home
 for(const n of[c9f,c9b]){n.set(-1,{x:640,y:-150,rot:34});n.t0=cw-.34}both(cw-.32,{x:246,y:34,rot:7},.5,'soft');both(cw+.2,{rot:-4,y:26},.3,'sine');both(am-.06,{x:120,y:-190,rot:5},.26,'in');both(am+.2,{x:0,y:-222,rot:0},.24,'out');both(se-.04,{y:4},.3,'in');both(se+.26,{y:0},.3,'spring');S.sfx(cw-.24,'whoosh',.4);S.sfx(se+.24,'thud',1);
 jw.to(se+.25,{y:'+=7'},.06,'out').to(se+.31,{y:'-=7'},.35,'spring');lit9.to(se+.22,{a:.62},.16,'out').to(se+.5,{a:.34},.8,'io').to(we,{a:.5},.4,'out');
 [0,1,2,3].forEach(i=>S.sfx(at('b9','within')+i*.13,'tick',.45));
 // the late months slide up, knock, and fall away
 pd9.forEach((p,i)=>{const y=-46-i*PH,x0=PW/2+188;p.set(-1,{x:x0+420,y,rot:0});p.t0=be-.12;p.to(be-.08+i*.05,{x:x0+92},.6,'soft').to(wa-.05+i*.03,{x:x0+58},.36,'sine').to(bc-.06+i*.02,{x:x0+3},.14,'in').to(bc+.08+i*.02,{x:x0+30+i*9},.22,'out').to(mo-.04-i*.05+.1,{x:x0+470+i*60,y:y+560,rot:24+i*13},.5,'in');p.t1=mo+.62});
 S.sfx(be-.05,'slide',.6);S.sfx(bc+.07,'thud',.7);S.sfx(mo+.1,'whoosh',.5);both(bc+.07,{x:-3},.05,'out');both(bc+.12,{x:0},.3,'spring');jw.to(bc+.07,{x:'-=2'},.05,'out').to(bc+.12,{x:'+=2'},.3,'spring')}
};
