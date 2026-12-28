// Shadow theatre in layered paper. A brass lantern throws two teeth onto a parchment screen: left is always root canal, right is always extraction.
// Shadow height = pain. A clawed puppet = pain that is feared; a plain tooth = pain that was reported. Only b3 (planks) and b2 (rule) carry a scale.
const M=require('../kit2/material.js'),P=require('../kit2/paper.js');
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font})=>{
 const B=S.B,at=S.at.bind(S),PI=Math.PI,TAU=PI*2,rad=PI/180,LO=+(process.env.KIT_LO||1);
 S.world('house');S.opts.frame=false;S.opts.backdrop=[2,0,2];
 // ================================================================ tools
 const WINE=['#2a0c16','#4a1522','#6e1f2e','#93303c','#b4484a'],SHD='#111b40',SHD2='#22336a';
 const path=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const path2=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))};
 const svg=G.svg,mir=s=>s.map(p=>p.map(([x,y])=>[-x,y])),mv=(s,x,y,k=1,r=0)=>G.tf(s,{x,y,s:k,rot:r});
 const lg=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,q])=>g.addColorStop(o,q));return g};
 const rgd=(c,x,y,r0,r1,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);st.forEach(([o,q])=>g.addColorStop(o,q));return g};
 // a sprite drawn freely on clear air: its silhouette and its shadow come from what was drawn
 const bakeFree=([x0,y0,x1,y1],draw,o)=>{const area=(x1-x0)*(y1-y0),res=(o.res||(area>5e5?1:1.25))*LO,pad=12,cw=Math.ceil((x1-x0+pad*2)*res),ch=Math.ceil((y1-y0+pad*2)*res),f=P.createCanvas(cw,ch),c=f.getContext('2d');c.scale(res,res);c.translate(pad-x0,pad-y0);draw(c);c.setTransform(1,0,0,1,0,0);c.globalAlpha=o.tex??.3;c.globalCompositeOperation='source-atop';c.fillStyle=c.createPattern(P.TEX,'repeat');c.fillRect(0,0,cw,ch);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  const sh=[];if(o.shadow!==0){const k=.25/res;for(const b of[5,14,34]){const p=Math.ceil(b*.75),t=P.createCanvas(Math.ceil(cw*k)+p*2,Math.ceil(ch*k)+p*2),q=t.getContext('2d');q.filter=`blur(${b*.25}px)`;q.drawImage(f,p,p,cw*k,ch*k);q.filter='none';q.globalCompositeOperation='source-in';q.fillStyle='#030920';q.fillRect(0,0,t.width,t.height);sh.push({c:t,p:p*4,w:t.width*4,h:t.height*4})}}
  return{face:f,sh,x:x0-pad,y:y0-pad,w:cw/res,h:ch/res,b:{x:x0,y:y0,w:x1-x0,h:y1-y0}}};
 const free=(box,draw,o={})=>{const n=S.paper(G.rect(box[0],box[1],box[2]-box[0],box[3]-box[1]),{px:0,py:0,lift:12,...o});n.bake=()=>n.sp||(n.sp=bakeFree(box,draw,n.o));return n};
 const same=(n,m)=>{n.bake=()=>m.bake();return n};
 // text pressed into the sheet
 const txt=(c,t,x,y,z,{color=PAL.night,w=700,al='center',press=true,a=1}={})=>{c.save();c.font=font(z,w);c.textAlign=al;c.textBaseline='alphabetic';c.globalAlpha*=a;if(press){c.fillStyle='rgba(255,250,230,.45)';c.fillText(t,x+z*.014,y+z*.03)}c.fillStyle=PAL[color]||color;c.fillText(t,x,y);c.restore()};
 const STEEL=[[0,'#f4f8fc'],[.16,'#c2cedd'],[.34,'#e6edf5'],[.5,'#8fa1ba'],[.68,'#c9d4e2'],[.84,'#7487a3'],[1,'#a9b8cb']],BRASS=[[0,'#fff0bd'],[.15,'#e9bd55'],[.33,'#ffe09a'],[.52,'#b97f24'],[.7,'#edc666'],[.86,'#94601a'],[1,'#cf9a3c']];
 // engraved name plate: brass = root canal, steel = extraction
 const plate=(label,o={})=>{const sz=o.size||40,w=measure(label,sz,700)+sz*1.7,h=sz*1.72,st=o.metal==='steel'?STEEL:BRASS;return free([-w/2-4,-h/2-4,w/2+4,h/2+4],c=>{const body=G.rrect(-w/2,-h/2,w,h,h*.24);M.cut(c,body,{color:o.metal==='steel'?'#aebccd':'#c9963a',lift:0,rough:.3,rim:1.4,paint:q=>{q.fillStyle=lg(q,-w/2,-h/2,w/2,h/2,st);q.fillRect(-w,-h,w*2,h*2)}});
   M.hole(c,G.rrect(-w/2+9,-h/2+9,w-18,h-18,h*.16),{color:o.metal==='steel'?'#dfe7f0':'#f3cf78',to:o.metal==='steel'?'#b5c3d5':'#d9a443',depth:4,rough:.2});
   for(const s of[-1,1]){const X=s*(w/2-h*.29);M.cut(c,G.ellipse(X,0,h*.085),{color:o.metal==='steel'?'#eef3f8':'#ffeab0',lift:2,rough:0});M.lines(c,[[[X-h*.05,h*.03],[X+h*.05,-h*.03]]],{color:'#4a3a1c',w:1.6})}
   txt(c,label,0,sz*.35,sz,{color:'#1a1424'})},{lift:9,...o})};
 // ================================================================ the theatre
 // parchment screen: rings of light cut from seven sheets, each one a step deeper
 const RINGS=[['#2b0f1d',980,760],['#54202a',800,610],['#8a3f2a',668,505],['#bb6a2e',548,412],['#dd9a44',436,326],['#f3c56e',324,244],['#fce7ae',206,160]];
 const CRIM=['#1c0a18','#4a1224','#7a2032','#ab3d3e','#d86c4e','#f0a673','#fbdcae'];
 const screenArt=(cx,cy,sd=1,k=1,pal)=>c=>{const R=RINGS.map((q,i)=>[pal?pal[i]:q[0],q[1],q[2]]);R.forEach(([col,rx,ry],i)=>{const n=R[i+1]||[pal?pal[6]:'#fff6d6'];if(!i){c.fillStyle=col;c.fillRect(-400,300,1900,1300);return}
   M.hole(c,G.blob(cx,cy,rx*k,ry*k,{seed:sd+i*3,amp:.045,lobes:7}),{color:col,to:mix(col,n[0],.35),depth:17-i*1.3,rough:1.2,sh:.62,lip:'rgba(255,226,160,.55)'})});
  // laid lines of the parchment
  const L=[],r=rng(sd+7);for(let y=560;y<1330;y+=13)L.push([[-80,y],[300,y+r()*3-1.5],[700,y+r()*3-1.5],[1160,y]]);M.lines(c,L,{color:'#7a3f1c',w:1,a:.13});
  for(const X of[cx-404,cx+404]){M.lines(c,[[[X,520],[X+3,900],[X,1330]]],{color:'#5a2416',w:2.4,a:.4,emboss:.4});const T=[];for(let y=640;y<1330;y+=24)T.push([[X-9,y+5],[X+10,y-5]]);M.lines(c,T,{color:'#ffe7ae',w:3,a:.55})}};
 const screen=(cx=540,cy=900,o={})=>S.paper(G.rect(-90,480,1260,860),{color:'#54202a',lift:0,thick:0,rim:0,rough:0,shadow:0,rich:false,tex:.5,lit:.3,px:cx,py:cy,z:-240,paint:screenArt(cx,cy,o.seed||2,o.k||1,o.pal),...o});

 // heavy curtain: stepped folds gathered by a tie-back. side -1 = left. Drawn from x=0 (frame edge) inwards.
 const curtainArt=(side,{w0=300,w1=118,w2=196,yt=1010,y0=470,y1=1440,n=9,sd=3,closed=false})=>c=>{c.save();c.scale(-side,1);
  const wid=y=>{const u=(y-y0)/(yt-y0);if(u<=1)return lerp(w0,w1,Math.pow(clamp(u),1.7));const v=clamp((y-yt)/(y1-yt));return lerp(w1,w2,Math.pow(Math.sin(v*PI/2),.8))};
  const nz=noise1(sd),X=(u,y)=>-90+(wid(y)+90)*Math.pow(u,.92)+nz(u*9+y/260)*7*Math.sin(clamp(u)*PI);
  const rib=(u0,u1)=>{const a=[],b=[];for(let y=y0;y<=y1;y+=14){a.push([X(u0,y),y]);b.unshift([X(u1,y),y])}return[[...a,...b]]};
  for(let i=n-1;i>=0;i--){const a=i/n,b=(i+1.28)/n,q=i%2,base=mix(WINE[2],WINE[3],q*.55+.12);
   M.cut(c,rib(a,Math.min(1,b)),{color:base,to:WINE[1],lift:11,sh:.62,rough:.8,seed:i+sd,rim:.8,paint:g=>{const d=1/n;[[0,.14,WINE[4],.85],[.14,.34,WINE[3],.7],[.62,.84,WINE[1],.6],[.84,1.3,WINE[0],.8]].forEach(([s,e,col,al])=>{g.globalAlpha=al;g.fillStyle=col;path(g,rib(a+s*d,Math.min(1.02,a+e*d)));g.fill()});g.globalAlpha=1;
     // woven gold sprigs
     g.fillStyle='#f0b45e';for(let y=y0+40+(q?26:0);y<y1;y+=52){const x=X(a+d*.42,y);g.globalAlpha=.42;for(const[dx,dy,r]of[[0,-6,1.8],[0,6,1.8],[-4,0,1.5],[4,0,1.5],[0,0,2.1]]){g.beginPath();g.arc(x+dx,y+dy,r,0,7);g.fill()}}g.globalAlpha=1}})}
  // gold braid along the leading edge, with a fringe
  const edge=[];for(let y=y0;y<=y1;y+=10)edge.push([X(1,y),y]);const F=[],r=rng(sd+2);for(let y=y0+4;y<y1;y+=6.5){const x=X(1,y);F.push([[x-2,y],[x+13+r()*3,y+7+r()*3]])}M.lines(c,F,{color:'#6b3a10',w:4.6});M.lines(c,F.map(p=>p.map(([x,y])=>[x-.6,y-1])),{color:'#f0c25c',w:2.6});
  M.cut(c,G.strip(edge.filter((_,i)=>i%6===0||i===edge.length-1),15),{color:'#d9a23c',to:'#a86f1d',lift:5,rough:.3,rim:1.1});M.lines(c,edge.filter((_,i)=>i%2===0).map(([x,y])=>[[x-6,y+4],[x+6,y-4]]),{color:'#7a4a12',w:2,a:.7});
  if(closed){c.restore();return}
  // tie-back and tassel
  const tx=X(1,yt);M.cut(c,G.strip([[-100,yt-46],[tx*.4,yt-8],[tx+10,yt+2]],[40,30]),{color:'#e2ac45',to:'#9c6519',lift:12,rough:.4,rim:1.2,paint:g=>M.foil(g,-100,yt-80,tx+120,110,{a:.5})});const T=[];for(let i=0;i<26;i++)T.push([[-94+i*(tx+96)/26,yt-44+i*1.75-13],[-84+i*(tx+96)/26,yt-44+i*1.75+16]]);M.lines(c,T,{color:'#7a4a12',w:2,a:.55});
  M.cut(c,G.ellipse(tx+6,yt+8,19),{color:'#ffdc86',to:'#b67a22',lift:8,rough:.2});const Q=[];for(let i=0;i<15;i++){const a=(i/14-.5)*.55;Q.push([[tx+6+Math.sin(a)*14,yt+58],[tx+6+Math.sin(a)*100,yt+128+Math.cos(a*3)*8]])}M.lines(c,Q,{color:'#6b3a10',w:7});M.lines(c,Q.map(p=>p.map(([x,y])=>[x-1.4,y-1])),{color:'#e8b64e',w:3.6});
  M.cut(c,svg(`M${tx-8} ${yt+22} C${tx-24} ${yt+30} ${tx-24} ${yt+56} ${tx-12} ${yt+66} L${tx+24} ${yt+66} C${tx+36} ${yt+56} ${tx+36} ${yt+30} ${tx+20} ${yt+22}Z`),{color:'#f3c25a',to:'#a86f1d',lift:6,rough:.3});c.restore()};
 const curtain=(side,o={},opt={})=>free(side<0?[-100,460,340,1450]:[-340,460,100,1450],curtainArt(side,o),{x:side<0?0:1080,z:66,lift:26,res:1,px:side<0?-60:60,py:470,...opt});
 const drapeHalf=(side,opt={})=>free(side<0?[-100,460,640,1450]:[-640,460,100,1450],curtainArt(side,{w0:548,w1:552,w2:556,n:12,sd:side<0?12:19,closed:true}),{x:side<0?0:1080,z:-60,lift:26,res:1,px:side<0?-60:60,py:470,...opt});
 // rail of tassels under the header
 const pelmetArt=c=>{const X=[];for(let x=-100;x<1190;x+=86)X.push(x);
  X.forEach((x,i)=>{for(let k=0;k<4;k++){const d=74-k*17,q=[];for(let j=0;j<=14;j++){const u=j/14;q.push([x+u*86,596+Math.sin(u*PI)*d+k*2])}M.cut(c,[[...q,[x+86,470],[x,470]]],{color:[WINE[2],WINE[3],WINE[2],WINE[1]][k],to:[WINE[1],WINE[2],WINE[1],WINE[0]][k],lift:k?4:12,rough:.5,seed:i*5+k,rim:.9})}
   const E=[];for(let j=1;j<14;j++){const u=j/14;E.push([[x+u*86,594+Math.sin(u*PI)*74],[x+u*86,612+Math.sin(u*PI)*74]])}M.lines(c,E,{color:'#6b3a10',w:5});M.lines(c,E.map(p=>p.map(([a,b])=>[a-.8,b-1])),{color:'#efc05a',w:2.8})});
  X.forEach(x=>{M.cut(c,svg(`M${x-9} 590 L${x+9} 590 L${x+13} 640 L${x-13} 640Z`),{color:'#f3c25a',to:'#a86f1d',lift:6,rough:.3});const Q=[];for(let i=0;i<7;i++)Q.push([[x-10+i*3.3,638],[x-14+i*4.7,668]]);M.lines(c,Q,{color:'#6b3a10',w:4.4});M.lines(c,Q,{color:'#e8b64e',w:2.4})})};
 const pelmet=(o={})=>free([-110,470,1190,690],pelmetArt,{z:40,lift:22,res:1,...o});

 // brass lantern on a chain. origin = ring at the top; the flame sits at y 190
 const lantern=(o={})=>{const g=S.group({x:540,y:640,z:30,...o}),fl=noise1(5);
  g.glow=S.glow({x:0,y:196,r:300,color:'#ff9a2a',a:.5});
  const chain=free([-14,-420,14,6],c=>{for(let i=0;i<17;i++){const y=-6-i*25;M.cut(c,i%2?G.add(G.ellipse(0,y,8,15),G.ellipse(0,y,3.6,10)):G.rrect(-3,y-14,6,28,3),{color:'#edc15c',to:'#8d5a16',lift:3,rough:0,rim:.8})}},{lift:8});
  const back=free([-70,70,70,300],c=>{path(c,G.rrect(-54,104,108,160,14));c.fillStyle=rgd(c,0,206,6,118,[[0,'#fffbe0'],[.22,'#ffe88e'],[.5,'#ffb732'],[.8,'#f2791c'],[1,'#b8430f']]);c.fill()},{lift:0,shadow:0,tex:.12});
  const flame=free([-44,96,44,262],c=>{for(const[s,y,f]of[[.36,206,'#ff7a1a'],[.28,213,'#ffb52e'],[.19,222,'#ffe97e'],[.1,232,'#ffffff']]){path(c,mv(svg(D.flame),0,y,s));c.fillStyle=f;c.fill()}},{lift:0,shadow:0,tex:0,py:244}).sway({rot:6,period:.9});
  const cage=free([-86,-12,86,330],c=>{const gd={color:'#f0c25c',to:'#9a6419',lift:6,rough:.3,rim:1.2};
   M.cut(c,G.add(G.ellipse(0,10,17),G.ellipse(0,10,9)),gd);
   // vented roof with cut teardrops
   const roof=svg('M-22 34 C-26 52 -74 70 -78 104 L78 104 C74 70 26 52 22 34Z');M.cut(c,roof,{...gd,lift:8,paint:q=>M.foil(q,-80,20,160,90,{a:.6})});for(let i=-2;i<=2;i++)M.hole(c,mv(svg('M0 -13 C7 -4 8 6 0 11 C-8 6 -7 -4 0 -13Z'),i*24,82,1.05,i*9),{color:'#fff0b8',to:'#f08f30',depth:3,rough:0});
   M.cut(c,G.rrect(-82,100,164,14,6),{...gd,lift:7});for(let i=0;i<13;i++)M.cut(c,G.ellipse(-72+i*12,107,3),{color:'#fff0bd',lift:1,rough:0});
   for(const x of[-56,-19,19,56])M.cut(c,G.rrect(x-3.6,112,7.2,150,3),{...gd,lift:5});for(const y of[160,214])M.cut(c,G.rrect(-58,y,116,6,3),{...gd,lift:4});
   M.cut(c,svg('M-70 258 L70 258 L84 288 L-84 288Z'),{...gd,lift:8,paint:q=>M.foil(q,-84,250,168,40,{a:.6})});M.cut(c,G.rrect(-62,286,124,14,6),{...gd,lift:5});M.cut(c,svg('M-16 300 L16 300 L0 326Z'),{...gd,lift:4});
   const T=[];for(let i=0;i<20;i++)T.push([[-72+i*7.5,264],[-76+i*8,283]]);M.lines(c,T,{color:'#6b3a10',w:1.6,a:.5})},{lift:14});
  g.hot=S.glow({x:0,y:206,r:130,color:'#ffc860',a:.42});g.add(g.glow,chain,back,flame,cage,g.hot);const ga=g.glow.get.bind(g.glow);g.glow.get=(p,t)=>p==='a'?ga('a',t)*(1+.06*fl(t*7)):ga(p,t);return g};
 // slide along its rail; the body lags, then swings out
 const go=(L,t,x,d=.9,amp=9)=>{const s=Math.sign(x-L.get('x',t))||1;L.to(t,{x},d,'io').to(t+.05,{rot:s*amp},d*.45,'sine').to(t+.05+d*.45,{rot:-s*amp*.85},d*.6,'sine').to(t+.05+d*1.05,{rot:s*amp*.4},.5,'sine').to(t+.55+d*1.05,{rot:0},.6,'sine')};
 // board on two ropes
 const sign=(label,o={})=>{const w=measure(label,62,800)+126,g=S.group({x:540,y:560,z:24,...o});g.add(free([-w/2-10,-240,w/2+10,150],c=>{for(const x of[-w/2+36,w/2-36]){const L=[];for(let i=0;i<34;i++)L.push([[x-5,-236+i*10],[x+5,-230+i*10]]);M.cut(c,G.rect(x-5,-238,10,300),{color:'#d8b27a',to:'#8a5f2c',lift:6,rough:.3});M.lines(c,L,{color:'#5a3a18',w:2,a:.7})}
  M.cut(c,G.rrect(-w/2,44,w,98,12),{color:'#8c2c3c',to:'#4a1522',lift:12,rough:.8,rim:1.6,paint:q=>{const L=[];for(let k=0;k<9;k++)L.push([[-w/2,52+k*10],[0,54+k*10],[w/2,51+k*10]]);M.lines(q,L,{color:'#2a0c16',w:1.6,a:.5})}});const f=G.rrect(-w/2+11,55,w-22,76,8)[0];M.lines(c,[f.concat([f[0]])],{color:'#f0c25c',w:3,a:.9});for(const x of[-w/2+36,w/2-36])M.cut(c,G.ellipse(x,60,7),{color:'#ffe19a',to:'#a56c1c',lift:3,rough:0});txt(c,label,0,115,62,{color:'#ffe9b0',w:800,press:false})},{lift:18}));return g};
 // ================================================================ shadow puppets: dark sheets with real cut-outs, the lit screen shines through
 const BODY='M-150 -40 C-205 -90 -236 -170 -214 -262 C-208 -300 -186 -344 -160 -378 C-150 -332 -124 -302 -92 -294 C-70 -290 -52 -302 -40 -322 C-24 -302 24 -302 40 -322 C52 -302 70 -290 92 -294 C124 -302 150 -332 160 -378 C186 -344 208 -300 214 -262 C236 -170 205 -90 150 -40 C168 40 172 130 150 220 C140 262 128 300 118 326 C108 300 96 250 84 190 C72 130 40 84 0 80 C-40 84 -72 130 -84 190 C-96 250 -108 300 -118 326 C-128 300 -140 262 -150 220 C-172 130 -168 40 -150 -40Z';
 const DROP='M0 -13 C6 -4 7 5 0 11 C-7 5 -6 -4 0 -13Z',EYE='M-142 -242 C-112 -238 -58 -204 -34 -168 C-62 -146 -124 -158 -142 -242Z';
 const spiral=(cx,cy,r0,turns,w,dir=1,a0=0)=>{const p=[];for(let i=0;i<=26;i++){const u=i/26,a=a0+dir*u*turns*TAU,r=r0*(1-u*.86);p.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return G.strip(p,[w,w*.4])};
 const mouth=(()=>{const p=[],f=x=>-26*(x/118)**2;for(let i=0;i<=12;i++){const x=-118+i*236/12;p.push([x,(i%2?-104:-140)+f(x)])}for(let i=11;i>=1;i--){const x=-118+i*236/12;p.push([x,(i%2?-62:-92)+f(x)*.55])}return[p]})();
 const gel=(c,s,st,b)=>{c.save();path(c,s);c.fillStyle=lg(c,b[0],b[1],b[2],b[3],st);c.fill('evenodd');c.restore()};
 const night=(c,x0,y0,x1,y1,k=0)=>lg(c,x0,y0,x1,y1,[[0,mix('#2b3d7c','#0b1230',k)],[.5,mix('#1a2756','#0b1230',k)],[1,mix('#0d1536','#070b1e',k)]]);
 // punch real holes, then give every cut a thin lit lip
 const punch=(c,list)=>{c.save();c.globalCompositeOperation='destination-out';for(const s of list){path(c,s);c.fill('evenodd')}c.restore();c.save();c.globalCompositeOperation='source-atop';c.lineWidth=1.7;c.strokeStyle='rgba(120,150,230,.55)';for(const s of list){path(c,s.map(p=>p.map(([x,y])=>[x-.8,y-1])));c.stroke()}c.restore()};
 const sheetFill=(c,s,b,k=0)=>{path(c,s);c.fillStyle=night(c,b[0],b[1],b[2],b[3],k);c.fill('evenodd');c.save();c.clip('evenodd');c.lineWidth=5;c.strokeStyle='rgba(130,160,235,.42)';c.translate(1.6,2.2);path(c,s);c.stroke();c.restore()};
 const bodyArt=c=>{const s=svg(BODY);sheetFill(c,s,[-200,-370,120,330]);const H=[];
  // border of seed holes following the outline
  const rim=G.offset(s,-19)[0],n=rim.length;let d=0;for(let i=1;i<n;i++){d+=Math.hypot(rim[i][0]-rim[i-1][0],rim[i][1]-rim[i-1][1]);if(d>17){d=0;const[x,y]=rim[i];if(y>-330&&y<285&&!(Math.abs(x)<62&&y>60&&y<140))H.push(G.ellipse(x,y,4.2,4.2,14))}}
  // brow of teardrops, cheeks of spirals
  for(const v of[-1,1]){for(let i=0;i<5;i++)H.push(mv(svg(DROP),v*(30+i*30),-222-i*13,1.05-i*.06,v*(34-i*3)));H.push(spiral(v*160,-140,27,1.5,8,v,v>0?PI*.9:PI*.1));
   for(let i=0;i<3;i++)H.push(mv(svg(DROP),v*(150-i*14),-94+i*13,.8,v*(120+i*16)))}
  // crown fissures
  for(const x of[-66,0,66])H.push(mv(svg('M0 -30 C5 -8 5 10 0 26 C-5 10 -5 -8 0 -30Z'),x,x?-268:-278,1,x?(x>0?-10:10):0));
  // scales on the trunk and down both legs
  const scale=(x,y,k)=>mv(svg('M-12 -6 C-8 8 8 8 12 -6 C8 2 -8 2 -12 -6Z'),x,y,k);
  for(let j=0;j<4;j++)for(let i=-4+(j%2?.5:0);i<=4;i++)if(Math.abs(i*27)<118&&!(Math.abs(i*27)<36&&j<3))H.push(scale(i*27,-28+j*20,1));
  H.push(svg('M0 -44 C16 -22 26 -8 14 12 C24 6 30 0 32 -8 C40 20 22 44 0 50 C-22 44 -40 20 -32 -8 C-30 0 -24 6 -14 12 C-26 -8 -16 -22 0 -44Z'));
  for(const v of[-1,1])for(let j=0;j<9;j++){const y=78+j*24,k=1-j*.07,cx=v*(119-j*.4);H.push(scale(cx-13*k,y,k),scale(cx+13*k,y,k));H.push(scale(cx,y+12,k))}
  punch(c,H);punch(c,[svg(EYE),mir(svg(EYE)),mouth]);
  // coloured gels behind eyes and mouth
  gel(c,G.offset(svg(EYE),2),[[0,'#ffe27a'],[.5,'#ff9a2e'],[1,'#e2331f']],[-142,-240,-40,-160]);gel(c,G.offset(mir(svg(EYE)),2),[[0,'#ffe27a'],[.5,'#ff9a2e'],[1,'#e2331f']],[142,-240,40,-160]);
  gel(c,mouth,[[0,'#e2331f'],[.5,'#ff8a2a'],[1,'#c4241c']],[0,-170,0,-60]);
  for(const v of[-1,1]){c.fillStyle='#0b1230';path(c,mv(svg('M0 -26 C10 -10 10 10 0 26 C-10 10 -10 -10 0 -26Z'),v*82,-192,.95,v*16));c.fill();c.fillStyle='#fff3c0';c.beginPath();c.arc(v*82-5,-201,4,0,7);c.fill()}
  c.save();c.globalCompositeOperation='source-atop';c.lineWidth=3;c.strokeStyle='rgba(7,11,30,.55)';for(const s of[svg(EYE),mir(svg(EYE)),mouth]){path(c,s);c.stroke()}c.restore()};
 const brass=(c,x,y,r=11)=>{M.cut(c,G.ellipse(x,y,r),{color:'#ffe19a',to:'#a56c1c',lift:3,rough:0,rim:1.3});M.cut(c,G.ellipse(x,y,r*.36),{color:'#7a4a12',lift:0,rough:0})};
 // right arm: origin at the shoulder; forearm origin at the elbow
 const upArm=c=>{const e=[];for(let i=0;i<=6;i++)e.push([i*19,i*10-26-(i%2?9:0)]);const s=svg('M-34 -30 C 10 -44 74 -20 128 22 C 138 44 126 74 104 82 C 70 70 40 58 20 66 C 6 50 -8 58 -22 44 C -44 20 -46 -10 -34 -30Z');sheetFill(c,s,[-40,-40,120,80]);const H=[];for(let i=0;i<4;i++)H.push(mv(svg(DROP),10+i*24,-6+i*13,1.25,64));for(let i=0;i<5;i++)H.push(G.ellipse(2+i*22,26+i*9,3.8));punch(c,H);brass(c,0,8)};
 const foreArm=c=>{const cl=(x,y,r,k,b)=>G.tf(svg(`M-15 14 C-19 -30 ${-10+b*.3} -72 ${b} -116 C${b*.6+12} -72 20 -34 16 14Z`),{x,y,s:k,rot:r}),arm=svg('M-30 10 C-34 -30 6 -70 14 -118 C 8 -140 12 -166 34 -178 C 62 -190 100 -176 104 -146 C 108 -122 90 -108 76 -98 C 66 -40 40 10 18 32 C 0 42 -26 34 -30 10Z');
  for(const s of[cl(28,-160,-42,.86,-18),cl(50,-172,-14,1.05,-8),cl(76,-168,14,1.08,8),cl(98,-144,46,.94,20),cl(18,-128,-86,.62,-14)])sheetFill(c,s,[-60,-290,150,-120]);sheetFill(c,arm,[-30,-180,90,30]);
  const H=[spiral(60,-140,19,1.4,6,1,PI)];for(let i=0;i<5;i++){H.push(mv(svg(DROP),2+i*12,4-i*24,1.1-i*.05,24));if(i<4)H.push(G.ellipse(22+i*12,4-i*24,3.4))}for(const[x,y,r]of[[24,-196,-42],[48,-222,-14],[80,-220,14],[128,-174,46]])H.push(mv(svg(DROP),x,y,.9,r));punch(c,H);brass(c,0,8)};
 // the horn is a hand file: ribbed handle, stop, spiral flutes
 const hornArt=c=>{const s=svg('M-3 0 L3 0 L13 -96 L-13 -96Z');sheetFill(c,s,[-10,-96,10,0]);sheetFill(c,G.rrect(-26,-112,52,17,6),[-20,-112,20,-96]);const h=[],k=9;for(let i=0;i<=k;i++)h.push([21+(i%2?4:0),-112-i*14]);const o=[...h,...h.slice().reverse().map(([x,y])=>[-x,y])];sheetFill(c,[o],[-24,-240,24,-112]);const H=[];for(let i=0;i<5;i++)H.push(G.rrect(-14,-131-i*22,28,6,3));for(let i=0;i<5;i++)H.push(G.poly([[-3-i*1.5,-14-i*16],[4+i*1.5,-21-i*16],[4+i*1.5,-25-i*16],[-3-i*1.5,-18-i*16]]));punch(c,H)};
 const rodArt=L=>c=>{M.cut(c,G.rrect(-4,-L,8,L,3),{color:'#3a2a24',to:'#1a1218',lift:0,rough:.2,rim:.8})};
 // fear: origin at the furcation line; unfolds from and tucks into a plain tooth
 const mkFear=(o={})=>{const g=S.group({z:-120,...o}),st={shadow:1,lift:15,sh:.5,tex:.22,res:1.25*(o.res||1)};
  g.halo=free([-300,-420,300,360],c=>{path(c,svg(BODY));c.fillStyle='rgba(17,27,64,.9)';c.fill()},{shadow:0,lift:0,a:.24,s:1.06,py:200}).sway({x:5,rot:.7,period:2.1});
  g.horn=S.group({x:0,y:-292});g.horn.add(free([-40,-250,40,12],hornArt,st));
  const arm=v=>{const a=S.group({x:v*150,y:-40,sx:v*.9,sy:.9,rot:v*-8}),f=S.group({x:104,y:52}),rod=free([-8,-900,8,4],rodArt(900),{shadow:0,lift:4,x:58,y:-150,rot:180});f.set(-2,{rot:12});f.add(rod,free([-120,-310,220,50],foreArm,st));a.add(f,free([-60,-60,150,100],upArm,st));a.fore=f;a.rod=rod;a.R=v*-8;return a};
  g.aL=arm(-1);g.aR=arm(1);g.body=free([-240,-390,240,336],bodyArt,{...st,py:200});g.add(g.halo,g.horn,g.aL,g.aR,g.body);
  g.breathe=()=>{g.aL.sway({rot:4,period:1.9});g.aR.sway({rot:4,period:1.7,phase:.4});g.aL.fore.sway({rot:8,period:1.3,phase:.2});g.aR.fore.sway({rot:8,period:1.5});g.sway({rot:1.1,y:5,period:2.4});return g};
  g.unfold=(t,d=.55)=>{g.horn.set(-1,{sy:0}).to(t+.14,{sy:1},d*.8,'back');for(const[a,k]of[[g.aL,0],[g.aR,.08]]){a.set(-1,{s:.05,rot:a.R*-2}).to(t+.06+k,{s:1,rot:a.R},d,'back');a.fore.set(-1,{rot:-100}).to(t+.16+k,{rot:0},d,'back')}return g};
  g.tuck=(t,d=.35)=>{g.horn.to(t,{sy:0},d,'in');for(const a of[g.aL,g.aR]){a.fore.to(t,{rot:-120},d,'in');a.to(t+.04,{s:.05,rot:a.R*-2},d,'in')}return g};return g};

 // plain shadows: the same tooth, no face. kind 'rct' carries a file, 'ext' hangs in the forceps
 const toothSil=svg(D.lowerMolar);
 const plainArt=kind=>c=>{const s=toothSil;if(kind==='rct'){c.save();c.translate(-60,-250);sheetFill(c,svg('M-4 60 L4 60 L11 -96 L-11 -96Z'),[-10,-96,10,0]);sheetFill(c,G.rrect(-26,-112,52,17,6),[-20,-112,20,-96]);const h=[];for(let i=0;i<=9;i++)h.push([21+(i%2?4:0),-112-i*14]);sheetFill(c,[[...h,...h.slice().reverse().map(([x,y])=>[-x,y])]],[-24,-240,24,-112]);punch(c,[0,1,2,3,4].map(i=>G.rrect(-14,-131-i*22,28,6,3)));c.restore()}
  sheetFill(c,s,[-190,-306,120,326]);const H=[],rim=G.offset(s,-17)[0];let d=0;for(let i=1;i<rim.length;i++){d+=Math.hypot(rim[i][0]-rim[i-1][0],rim[i][1]-rim[i-1][1]);if(d>22){d=0;const[x,y]=rim[i];if(y<290&&!(Math.abs(x)<50&&y>20))H.push(G.ellipse(x,y,3.6))}}
  for(const x of[-78,0,82])H.push(mv(svg('M0 -30 C5 -8 5 10 0 26 C-5 10 -5 -8 0 -30Z'),x,-236,.9,x?(x>0?-8:8):0));
  const scale=(x,y,k)=>mv(svg('M-12 -6 C-8 8 8 8 12 -6 C8 2 -8 2 -12 -6Z'),x,y,k);for(let j=0;j<4;j++)for(let i=-3+(j%2?.5:0);i<=3;i++)H.push(scale(i*30,-62+j*22,1.05));for(const v of[-1,1])for(let j=0;j<8;j++){const y=52+j*27,k=1-j*.07,cx=v*(112+(y<150?0:4));H.push(scale(cx-14*k,y,k),scale(cx+14*k,y,k),scale(cx,y+13,k))}
  H.push(mv(svg('M0 -44 C16 -22 26 -8 14 12 C24 6 30 0 32 -8 C40 20 22 44 0 50 C-22 44 -40 20 -32 -8 C-30 0 -24 6 -14 12 C-26 -8 -16 -22 0 -44Z'),0,-136,1));punch(c,H)};
 // ================================================================ lower molar forceps seen from the facial side: the facial beak in front with its point at the furcation, the lingual beak behind
 // origin = the point of the facial beak; up is towards the crown and the hinge
 const BEAK='M2 30 C-10 8 -40 -8 -60 -40 C-80 -84 -78 -150 -66 -206 C-58 -258 -54 -300 -52 -352 L52 -352 C54 -300 60 -258 68 -206 C80 -150 82 -84 62 -40 C42 -8 14 8 2 30Z';
 const HUP=[[[0,-398],[52,-486],[132,-588],[262,-742],[420,-930],[520,-1052]],[[0,-398],[96,-452],[212,-530],[372,-650],[560,-800],[690,-906]]],HSIDE=[[[0,-398],[66,-458],[184,-506],[360,-540],[560,-566],[780,-584]],[[0,-398],[92,-398],[214,-414],[372,-436],[560,-456],[780,-470]]],HLOW=[[[0,-398],[84,-452],[216,-456],[390,-424],[590,-356],[800,-270]],[[0,-398],[98,-392],[218,-374],[380,-326],[570,-250],[780,-150]]];
 const steelRod=(c,pts,w,{knurl=true,seed=1}={})=>{const s=G.strip(pts,w),b=G.bbox(s);M.cut(c,s,{color:'#c4cfdd',to:'#7f91ab',lift:13,rough:.3,rim:1.6,seed,paint:q=>{q.fillStyle=lg(q,b.x,b.y+b.h*.3,b.x+b.w*.55,b.y+b.h*.86,STEEL);q.globalAlpha=.55;q.fillRect(b.x,b.y,b.w,b.h);q.globalAlpha=1}});
  const p=G.smooth(pts,false)[0],n=p.length,W=typeof w==='function'?w:()=>w,at=(u,k)=>{const i=clamp(Math.round(u*(n-1)),1,n-2),a=p[i-1],z=p[i+1],d=Math.hypot(z[0]-a[0],z[1]-a[1]),nx=-(z[1]-a[1])/d,ny=(z[0]-a[0])/d,h=W(u)/2*k;return[p[i][0]+nx*h,p[i][1]+ny*h]};
  // raised centre plate, then cross-hatched grip
  const plate=[];for(let i=0;i<=30;i++)plate.push(at(.06+i/30*.9,-.52));for(let i=30;i>=0;i--)plate.push(at(.06+i/30*.9,.5));M.cut(c,[plate],{color:'#e3eaf2',to:'#93a4bc',lift:4,rough:.2,rim:1.2});
  if(knurl){const L=[];for(let u=.4;u<.93;u+=.0125)L.push([at(u,-.44),at(u+.022,.42)]);const R=[];for(let u=.4;u<.93;u+=.0125)R.push([at(u+.022,-.44),at(u,.42)]);M.lines(c,L,{color:'#33425f',w:2.6,a:.75});M.lines(c,R,{color:'#33425f',w:2.6,a:.6});M.lines(c,L.map(q=>q.map(([x,y])=>[x+2,y+2.4])),{color:'#ffffff',w:1.4,a:.6})}
  M.lines(c,[Array.from({length:31},(_,i)=>at(.05+i/30*.9,-.78))],{color:'#ffffff',w:3.4,a:.85})};
 const beakArt=front=>c=>{const s=svg(BEAK),b=[-80,-352,80,30];M.cut(c,s,{color:'#cbd5e2',to:'#8596b0',lift:front?14:0,rough:.3,rim:1.8,paint:q=>{q.fillStyle=lg(q,-84,-200,84,-150,STEEL);q.globalAlpha=.75;q.fillRect(-100,-400,200,460);q.globalAlpha=1}});if(!front)return;
  M.plies(c,s,{n:3,step:13,color:'#aebccf',to:'#eef3f8',lift:5,rough:.4});M.cut(c,svg('M2 -6 C-12 -40 -16 -120 -12 -330 L14 -330 C18 -120 16 -40 2 -6Z'),{color:'#f8fbfd',to:'#8ea0b9',lift:5,rough:.2,rim:1.3});
  M.lines(c,[-1,1].flatMap(v=>[0,1,2].map(i=>[[v*(30+i*8),-70-i*6],[v*(34+i*8),-170],[v*(26+i*6),-300]])),{color:'#4a5b78',w:1.8,a:.5,emboss:.6})};
 const hingeArt=c=>{M.cut(c,G.ellipse(0,-398,66),{color:'#b9c6d7',to:'#73859f',lift:12,rough:.3,rim:1.8});M.plies(c,G.ellipse(0,-398,66),{n:2,step:12,color:'#d5deea',to:'#f3f7fb',lift:5});M.cut(c,G.ellipse(0,-398,25),{color:'#ffe19a',to:'#a56c1c',lift:6,rough:0,rim:1.6});M.lines(c,[[[-15,-389],[15,-407]]],{color:'#5a3a10',w:6});0};
 const forceps=(o={})=>{const g=S.group(o),[HA,HB]=o.low?HLOW:o.side?HSIDE:HUP,bx=o.low?[-60,-520,850,-100]:o.side?[-60,-660,850,-330]:[-60,-1110,760,-330],w=u=>u<.14?lerp(66,50,u/.14):u<.9?50+Math.sin((u-.14)/.76*PI)*10:lerp(50,40,(u-.9)/.1),q={lift:16,res:1.2*(o.res||1)};
  g.b=S.group({px:0,py:-398});g.b.add(free(bx,c=>steelRod(c,HB,w,{seed:3}),q));g.back=free([-100,-370,100,60],beakArt(false),{...q,y:-26,x:16,shade:.35});
  g.a=S.group({px:0,py:-398});g.a.add(free(bx,c=>steelRod(c,HA,w,{seed:5}),q));g.front=free([-100,-370,100,60],beakArt(true),q);g.a.add(g.front);g.hinge=free([-80,-480,80,-320],hingeArt,{...q,lift:9});
  g.add(g.b,g.a,g.hinge);g.squeeze=(t,k,d=.2,e='io')=>{g.a.to(t,{rot:-k},d,e);g.b.to(t,{rot:k*.9},d,e);g.front.to(t,{y:-k*2.2},d,e);return g};return g};
 // the forceps as a silhouette: beaks on both sides of the crown, handles in a V
 const forcepsSil=c=>{const H=[];for(const v of[-1,1]){const V=q=>q.map(([x,y])=>[x*v,y]),hd=V([[-18,-404],[34,-476],[84,-590],[118,-760],[128,-940]]),bk=V([[14,-404],[92,-372],[184,-318],[226,-232],[212,-140],[166,-44]]);sheetFill(c,G.strip(hd,u=>u<.14?lerp(58,46,u/.14):46+Math.sin(u*PI)*8),[-140,-940,140,-400]);sheetFill(c,G.strip(bk,u=>lerp(62,20,u*u)),[-230,-400,230,-40]);const p=G.smooth(hd,false)[0];for(let u=.3;u<.95;u+=.062){const[x,y]=p[Math.round(u*(p.length-1))];H.push(mv(svg(DROP),x,y,1.15,v*8))}const q=G.smooth(bk,false)[0];for(const u of[.3,.44,.58,.7]){const[x,y]=q[Math.round(u*(q.length-1))];H.push(G.ellipse(x,y,5-u*2))}}
  sheetFill(c,G.ellipse(0,-404,58),[-60,-460,60,-340]);H.push(G.add(G.ellipse(0,-404,30),G.ellipse(0,-404,21)),G.ellipse(0,-404,8));punch(c,H)};

 // ================================================================ hand file that follows a curved canal: pts run from the tip up to the handle
 const fileArt=(pts,{w=[5,17],num='20',from=.5}={})=>c=>{const p=G.smooth(pts,false)[0],n=p.length,L=[0];for(let i=1;i<n;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=L[n-1],pt=(d,k)=>{let i=1;while(i<n-1&&L[i]<d)i++;const a=p[i-1],b=p[i],u=(d-L[i-1])/((L[i]-L[i-1])||1),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,h=lerp(w[0],w[1],d/T)/2*k;return[lerp(a[0],b[0],u)+nx*h,lerp(a[1],b[1],u)+ny*h]};
  M.cut(c,G.strip(pts,w),{color:'#e8eef5',to:'#aab8cb',lift:7,rough:0,rim:.5,paint:q=>{for(let d=2,st;d<T*.72;d+=st){st=9+13*d/T;for(const[o,z,f]of[[0,.34,'#3a4c69'],[.34,.5,'#8496b2'],[.62,.9,'#ffffff']]){path(q,[[pt(d+o*st,-1.3),pt(d+(o+.62)*st,1.3),pt(d+(z+.62)*st,1.3),pt(d+z*st,-1.3)]]);q.fillStyle=f;q.fill()}}}});
  const e=p[n-1],f=p[n-8],a=Math.atan2(e[1]-f[1],e[0]-f[0])+PI/2;c.save();c.translate(e[0],e[1]);c.rotate(a);const gd={color:'#ffd766',to:'#d18f1c',rough:.2,rim:1.2};
  M.cut(c,G.rrect(-29,2,58,17,7),{color:'#6f9be0',to:'#2a54a0',lift:6,rough:.2});M.cut(c,G.rrect(-17,-13,34,17,4),{color:'#e6edf5',to:'#8fa1ba',lift:4,rough:0});
  M.cut(c,svg('M-20 -12 L20 -12 C30 -20 34 -34 33 -52 L29 -150 C28 -168 20 -178 0 -178 C-20 -178 -28 -168 -29 -150 L-33 -52 C-34 -34 -30 -20 -20 -12Z'),{...gd,lift:9});for(let i=0;i<6;i++)M.cut(c,G.rrect(-34+i*.6,-56-i*13.4,68-i*1.2,10,5),{...gd,lift:3.4});
  M.cut(c,G.rrect(-23,-168,46,33,8),{color:'#fff3cf',to:'#f3d68a',lift:2.5,rough:.2});txt(c,num,0,-142,27,{color:'#5a3a10',w:800,press:false});c.restore()};
 const DC=[[119,296],[118,230],[115,160],[107,100],[94,40],[80,-20],[64,-110],[50,-210],[40,-310],[32,-390]],MC=[[-106,296],[-111,230],[-110,165],[-103,100],[-92,42],[-78,-20],[-62,-110],[-48,-210],[-38,-310],[-30,-390]];
 const rctFile=(pts,o={},q={})=>free([-190,-600,190,320],fileArt(pts,q),{lift:10,tex:.15,...o});
 // ================================================================ b1  WIDE. The feared one towers, then the plain one overtakes it
 S.headline('b1',{sub:'Root canal or extraction'});
 const p1=at('b1','pulling'),h1=at('b1','hurt'),r1=at('b1','root'),t2=B.b2.t0;
 const A1=S.group({order:0});
 const mkPlain=(kind,o)=>{const g=S.group({z:-150,...o}),st={shadow:1,lift:15,sh:.5,tex:.22,res:1.25};g.pen=free([-300,-420,300,360],c=>{path(c,toothSil);c.fillStyle='rgba(17,27,64,.9)';c.fill()},{shadow:0,lift:0,a:.22,s:1.05,py:60}).sway({x:5,rot:.5,period:1.9});g.add(g.pen);g.body=free([-240,-510,240,336],plainArt(kind),st);g.add(g.body);if(kind==='ext'){g.fc=free([-270,-980,270,0],forcepsSil,st);g.add(g.fc)}return g};
 // access cavity: stepped dentin walls down to the chamber
 const access=(o={})=>{const q=svg('M-66 -276 C-40 -262 40 -262 62 -278 C64 -230 70 -190 82 -146 C40 -132 -40 -132 -84 -146 C-72 -190 -68 -230 -66 -276Z');return S.paper(q,{color:'#c08a4a',lift:0,thick:0,rim:0,plies:0,shadow:0,rough:.3,paint:c=>{M.hole(c,q,{color:'#d9a866',to:'#a8743a',depth:9,rough:.3});M.hole(c,svg('M-50 -272 C-30 -256 28 -256 46 -272 C48 -226 54 -186 66 -138 L-68 -138 C-56 -186 -52 -226 -50 -272Z'),{color:'#8a4a2c',to:'#6a2a24',depth:9,rough:.3});M.hole(c,svg('M-34 -264 C-20 -248 18 -248 30 -264 C32 -220 38 -180 50 -132 L-52 -132 C-40 -180 -36 -220 -34 -264Z'),{color:'#3d1712',to:'#7e2a28',depth:12,rough:.3})},...o})};
 const sc1=screen(540,890,{z:-240}),fear1=mkFear({x:300,y:1034,s:1,z:-150}).breathe();
 const ext1=mkPlain('ext',{x:790,y:1150,s:.42}),rct1=mkPlain('rct',{x:296,y:1150,s:.6});
 const j1=K.jaw(S,{x:712,y:1246,s:.62,gap:555,seed:4}),tR1=j1.parts.tooth,tL1=j1.parts.teeth[0];
 const fl1=rctFile(DC);tL1.add(access(),fl1);
 const fc1=forceps({x:4,y:26,s:1.04,side:true});tR1.add(fc1);
 const lan1=lantern({x:512,y:640,s:.84,z:20});
 const cL=curtain(-1,{w0:166,w1:62,w2:104}),cR=curtain(1,{w0:166,w1:58,w2:104,sd:8}),pel=pelmet();
 const plL=plate('Root canal',{x:368,y:1288,size:35,z:14}),plR=plate('Extraction',{x:712,y:1288,size:35,z:14,metal:'steel'});
 A1.add(sc1,ext1,rct1,fear1,j1,plL,plR,lan1,cL,cR,pel);A1.hide(t2+.12);
 cL.sway({x:3,rot:.25,period:5});cR.sway({x:3,rot:.25,period:5.6,phase:.3});
 S.cam.set(-1,{s:1.05,y:10,z:0}).to(-.4,{s:1,y:0},p1+2.2,'io');
 rct1.show(r1);fc1.a.set(-1,{rot:5});fc1.b.set(-1,{rot:-4});
 for(let i=0;i<7;i++)fl1.to(i*.4,{y:i%2?0:-26,rot:i%2?0:-1.2},.4,'sine');
 // squeeze, rock and lift: the socket fibres hold
 fc1.squeeze(p1-.04,1.2,.16,'in');S.sfx(p1+.05,'tap',.7);
 tR1.to(p1+.12,{rot:4},.16,'sine').to(p1+.28,{rot:-4},.22,'sine').to(p1+.5,{rot:3,y:'-=10'},.2,'sine').to(p1+.7,{rot:-1,y:'-=12'},.24,'sine').to(h1+.1,{rot:1.5,y:'-=26'},.4,'back');
 go(lan1,p1-.05,566,.95,8);S.sfx(p1,'whoosh',.5);
 // the plain shadow shoots up; the feared one shrinks back
 ext1.to(p1+.05,{s:.58},.6,'io').to(h1-.14,{s:1},.62,'back');ext1.sway({rot:.5,period:3.6});S.sfx(h1-.08,'whoosh',.8);
 fear1.to(h1-.02,{s:.76,y:1092,x:262},.5,'soft');for(const a of[fear1.aL,fear1.aR]){a.to(h1,{rot:a.R*.3},.4,'back')}
 // claws tuck in, the face closes, a plain shadow is left
 fear1.tuck(r1-.12,.3);fear1.to(r1-.05,{s:.62},.3,'in');fear1.body.to(r1+.12,{a:0},.12,'lin');fear1.halo.to(r1+.1,{a:0},.12,'lin');fear1.t1=r1+.3;rct1.set(-1,{a:0}).to(r1+.06,{a:1},.14,'lin').to(r1+.16,{s:.68},.5,'spring');S.sfx(r1,'drop',.6);
 S.coverAt=r1-.16;S.coverCam={s:1.02,x:0,y:60};
 // ================================================================ b2a  THE HOUSE. A cohort watches from the dark, a paper fan opens day by day
 const c2=at('b2','cohort'),k2=at('b2','tracked'),f2=at('b2','first'),e2=at('b2','even'),s2=at('b2','simple'),x2=at('b2','extractions'),o2=at('b2','higher'),v2=at('b2','severe'),n2=at('b2','root'),t3=B.b3.t0;
 const drL=drapeHalf(-1,{order:4}),drR=drapeHalf(1,{order:4}),shut=t2-.3;
 drL.set(-1,{x:-700}).show(shut).to(shut,{x:-8},.42,'soft').sway({x:3,rot:.12,period:4.4});drR.set(-1,{x:1780}).show(shut).to(shut,{x:1088},.42,'soft').sway({x:3,rot:.12,period:4.9,phase:.4});S.sfx(shut,'whoosh',.8);
 const pel2=pelmet({order:6});pel2.show(t2+.12);
 // fan: seven leaves on one hub
 const FR=628,LA=20.4,A2=S.group({x:540,y:1346,z:-30,order:8}),wedge=(a0,a1,r0,r1)=>{const p=[];for(let i=0;i<=10;i++){const a=(lerp(a0,a1,i/10)-90)*rad;p.push([Math.cos(a)*r1,Math.sin(a)*r1])}for(let i=10;i>=0;i--){const a=(lerp(a0,a1,i/10)-90)*rad;p.push([Math.cos(a)*r0,Math.sin(a)*r0])}return[p]};
 const leafArt=i=>c=>{const h=LA/2+.7,warm=i%2,base=warm?'#f0cf8a':'#8c2c3c',to=warm?'#d9a24e':'#4a1522',n=6;
  const out=[];for(let k=0;k<=24;k++){const u=k/24,a=(lerp(-h,h,u)-90)*rad,r=FR-14+Math.abs(Math.sin(u*PI*3))*20;out.push([Math.cos(a)*r,Math.sin(a)*r])}for(const s of[h,-h]){const a=(s-90)*rad;out.push([Math.cos(a)*70,Math.sin(a)*70])}
  M.cut(c,[out],{color:base,to,lift:0,rough:.4,rim:1.3,paint:g=>{for(let k=0;k<n;k++){const a0=lerp(-h,h,k/n),a1=lerp(-h,h,(k+1)/n);path(g,wedge(a0,a1,60,FR+20));g.fillStyle=k%2?'rgba(30,8,18,.30)':'rgba(255,240,200,.20)';g.fill()}
   // painted band, cut teeth, gold rules
   for(const[r0,r1,f]of[[FR-56,FR-48,'#f6d27a'],[FR-250,FR-244,'#f6d27a'],[FR-300,FR-296,'#f6d27a']]){path(g,wedge(-h,h,r0,r1));g.fillStyle=f;g.globalAlpha=.8;g.fill();g.globalAlpha=1}}});
  for(const a of[-5.6,0,5.6]){const q=(a-90)*rad,r=FR-272;M.hole(c,mv(svg(D.mini),Math.cos(q)*r,Math.sin(q)*r,.25,a),{color:warm?'#6e1f2e':'#2a0c16',depth:5,rough:.2})}
  for(const a of[-7.6,-3.8,0,3.8,7.6]){const q=(a-90)*rad,r=FR-32;M.hole(c,mv(svg(DROP),Math.cos(q)*r,Math.sin(q)*r,1.15,a),{color:warm?'#6e1f2e':'#2a0c16',depth:4,rough:0})}
  for(const a of[-3.4,3.4]){const q=(a-90)*rad;for(const r of[FR-340,FR-376,FR-412])M.hole(c,mv(svg(DROP),Math.cos(q)*r,Math.sin(q)*r,1,a+180),{color:warm?'#6e1f2e':'#2a0c16',depth:4,rough:0})}
  // medallion for the day
  M.cut(c,G.star(0,-(FR-152),60,70,18),{color:warm?'#6e1f2e':'#f0cf8a',to:warm?'#4a1522':'#d9a24e',lift:7,rough:.3,rim:1.2});M.cut(c,G.ellipse(0,-(FR-152),54),{color:warm?'#8c2c3c':'#fbeec6',to:warm?'#5a1a28':'#ecc77e',lift:4,rough:.3});
  // ribs of brass
  const rib=a=>{const q=(a-90)*rad;return G.strip([[Math.cos(q)*30,Math.sin(q)*30],[Math.cos(q)*(FR-6),Math.sin(q)*(FR-6)]],[13,7])};M.cut(c,rib(-h+.5),{color:'#ffe19a',to:'#9a6419',lift:6,rough:.2,rim:1})};
 const leaves=[];for(let i=0;i<7;i++){const ang=(i-3)*LA,g=S.group({}),lf=free([-150,-FR-22,150,-20],leafArt(i),{lift:14,res:1.05,px:0,py:0}),d=S.text(String(i+1),{size:112,x:0,y:-(FR-152),color:i%2?'#ffe9b0':'#4a1522',weight:800,lift:5,thick:2});g.add(lf,d);A2.add(g);const t=f2-.42+i*.085;g.set(-1,{rot:-3.6*LA}).to(t,{rot:ang},.5,'back').show(f2-.44);d.set(-1,{rot:3.6*LA}).to(t,{rot:-ang},.5,'back');S.sfx(t+.1,'flip',.35);leaves.push(g)}
 A2.add(free([-90,-90,90,90],c=>{M.cut(c,G.star(0,0,70,84,20),{color:'#e8b64e',to:'#94601a',lift:14,rough:.3});M.cut(c,G.ellipse(0,0,52),{color:'#ffe9b0',to:'#d99a36',lift:6,rough:.2})},{lift:16}));A2.sway({rot:.5,period:4});
 A2.show(f2-.5).from(f2-.5,{y:'+=300'},.4,'soft');
 // the fan folds shut and drops as the curtains part
 leaves.forEach((g,i)=>{const t=e2-.12+(6-i)*.02;g.to(t,{rot:-3.5*LA},.3,'in');g.kids[1].to(t,{rot:3.5*LA},.3,'in')});A2.to(e2+.14,{y:1346+640},.32,'in').hide(e2+.48);S.sfx(e2-.08,'flip',.7);S.sfx(e2+.2,'whoosh',.5);
 // the cohort from behind: hair, ears and collars cut from dark paper, rimmed by stage light
 const SK=['#5b3a33','#7a4a3a','#8f5d46','#6b4238','#a06a50'],headArt=(kind,hair,cloth,skin)=>c=>{const amb='#ffb95a';
  M.cut(c,svg('M-128 250 C-132 176 -104 138 -44 122 L44 122 C104 138 132 176 128 250 L132 420 L-132 420Z'),{color:cloth,to:mix(cloth,'#080c1e',.5),lift:10,rough:.6,rim:1.2,paint:q=>{const L=[];for(let i=0;i<9;i++)L.push([[-110+i*27,170+Math.abs(i-4)*8],[-118+i*29,420]]);M.lines(q,L,{color:'#070a18',w:3,a:.35,emboss:.18})}});
  M.cut(c,svg('M-60 132 C-40 154 40 154 60 132 L52 108 L-52 108Z'),{color:mix(cloth,'#ffffff',.16),to:cloth,lift:5,rough:.4});M.cut(c,svg('M-32 66 L32 66 L40 136 C16 148 -16 148 -40 136Z'),{color:skin,to:mix(skin,'#140a12',.4),lift:5,rough:.3});
  for(const v of[-1,1])M.cut(c,mv(svg('M0 -16 C14 -22 20 -4 13 10 C8 20 0 20 -2 12Z'),v*70,14,1.15),{color:skin,to:mix(skin,'#140a12',.35),lift:4,rough:.2});
  const H={short:'M0 -88 C52 -88 80 -52 80 -4 C80 40 60 80 34 92 C14 100 -14 100 -34 92 C-60 80 -80 40 -80 -4 C-80 -52 -52 -88 0 -88Z',long:'M0 -92 C58 -92 88 -52 90 4 C92 70 100 120 96 172 C60 190 -60 190 -96 172 C-100 120 -92 70 -90 4 C-88 -52 -58 -92 0 -92Z',bun:'M0 -84 C50 -84 78 -50 78 -4 C78 40 58 78 30 92 C12 98 -12 98 -30 92 C-58 78 -78 40 -78 -4 C-78 -50 -50 -84 0 -84Z',bald:'M0 -84 C48 -84 74 -50 74 -6 C74 36 56 78 30 92 C12 98 -12 98 -30 92 C-56 78 -74 36 -74 -6 C-74 -50 -48 -84 0 -84Z',curly:null}[kind];
  const hs=H?svg(H):[Array.from({length:120},(_,i)=>{const a=i/120*TAU,r=90+7*Math.abs(Math.sin(a*8.5))+4*Math.sin(a*3+1);return[Math.cos(a)*r*1.06,-6+Math.sin(a)*r]})];M.cut(c,hs,{color:kind==='bald'?skin:hair,to:mix(kind==='bald'?skin:hair,'#080a18',.45),lift:9,rough:kind==='curly'?2.4:.8,rim:1.5,paint:q=>{if(kind==='bald'){M.cut(q,svg('M-80 20 C-60 40 60 40 80 20 L80 120 L-80 120Z'),{color:hair,to:mix(hair,'#080a18',.4),lift:4,rough:1.4});return}if(kind==='curly'){const r=rng(9);for(let i=0;i<150;i++){const a=r()*TAU,d=Math.sqrt(r())*90,x=Math.cos(a)*d,y=-6+Math.sin(a)*d;M.lines(q,[Array.from({length:10},(_,k)=>[x+Math.cos(k*.7)*(11-k*.8),y+Math.sin(k*.7)*(11-k*.8)])],{color:r()>.45?mix(hair,'#ffb27a',.34):mix(hair,'#000000',.5),w:3,a:.8})}return}
    const L=[];for(let i=0;i<26;i++){const u=i/25-.5;L.push([[u*26,-86],[u*120,-40],[u*168,30],[u*(kind==='long'?186:70),kind==='long'?180:96]])}M.lines(q,L.filter((_,i)=>i%2),{color:mix(hair,'#ffffff',.26),w:2,a:.7});M.lines(q,L.filter((_,i)=>i%2===0),{color:'#070a18',w:2.4,a:.5})}});
  if(kind==='bun'){M.cut(c,G.ellipse(0,-92,42,36),{color:mix(hair,'#ffffff',.08),to:mix(hair,'#080a18',.4),lift:10,rough:1});M.lines(c,[0,1,2,3].map(k=>Array.from({length:14},(_,i)=>[Math.cos(i*.45+k)*(34-k*7),-92+Math.sin(i*.45+k)*(28-k*6)])),{color:mix(hair,'#ffffff',.3),w:2,a:.7});M.cut(c,G.rrect(-30,-66,60,10,5),{color:'#e8b64e',to:'#94601a',lift:3})}
  // warm rim from the stage
  c.save();c.globalCompositeOperation='source-atop';c.strokeStyle=amb;c.globalAlpha=.5;c.lineWidth=5;path(c,hs);c.stroke();c.globalAlpha=.24;c.lineWidth=5;path(c,svg('M-128 250 C-132 176 -104 138 -44 122 L44 122 C104 138 132 176 128 250'));c.stroke();c.restore()};
 const PEOPLE=[['long','#2c1a24','#22335f',0],['short','#1c1622','#3a1626',1],['bun','#4a2a22','#1b2a52',3],['bald','#241a22','#2a1c3c',2],['curly','#1d1420','#24406a',0],['short','#5a3a2a','#401a2a',4]];
 const seat=(i,x,y,s,z,ord,t)=>{const[k,h,cl,sk]=PEOPLE[i%6],n=free([-150,-140,150,430],headArt(k,h,cl,SK[sk]),{x,y,s,z,order:ord,lift:24,res:1.1,px:0,py:400});n.from(t,{y:'+=420'},.62,'soft').sway({rot:.9,y:2,period:3.2+(i%3)*.7,phase:i*.23});n.exit(e2-.2+Math.abs(x-540)*.0002,{y:'+=520'},.36,'in');return n};
 [[1,40],[4,196],[0,352],[3,508],[2,664],[5,820],[1,976],[4,1120]].forEach(([i,x],k)=>seat(i,x,1212,.64,10,20,t2-.22+k*.05));
 [[2,96],[5,330],[4,572],[0,806],[3,1030]].forEach(([i,x],k)=>seat(i,x,1268,.98,64,30,t2-.02+k*.07));S.sfx(t2,'slide',.6);
 // a follow spot on the closed curtain
 S.dyn((c,t)=>{const x=540+Math.sin(t*1.3)*150,y=905+Math.sin(t*.9+1)*26;c.globalCompositeOperation='screen';c.fillStyle=rgd(c,x,y,40,330,[[0,'rgba(255,196,120,.50)'],[.72,'rgba(255,170,96,.34)'],[.8,'rgba(255,160,90,.08)'],[1,'rgba(255,150,80,0)']]);c.fillRect(0,560,1080,900)},{order:5}).show(t2).hide(f2+.1).from(t2,{a:0},.4,'out').to(f2-.3,{a:0},.3);
 // two groups in one cohort: paddles for root canal (brass file) and extraction (steel forceps)
 const paddleArt=k=>c=>{const br=k===0;M.cut(c,G.rrect(-8,60,16,190,6),{color:'#8f5c30',to:'#4a2a18',lift:8,rough:.4});M.cut(c,G.ellipse(0,0,84),{color:br?'#d9a23c':'#9fb0c6',to:br?'#8d5a16':'#6a7c98',lift:12,rough:.3,rim:1.6,paint:q=>M.foil(q,-84,-84,168,168,{a:.55})});M.hole(c,G.ellipse(0,0,68),{color:br?'#fbeec6':'#eef3f8',to:br?'#ecc77e':'#c2cedd',depth:6,rough:.2});
   if(br){c.save();c.translate(-2,30);c.rotate(.42);c.scale(.36,.36);fileArt([[0,70],[0,0],[0,-60],[0,-100]],{w:[5,16]})(c);c.restore()}else{c.save();c.translate(0,44);c.scale(.2,.2);const w=()=>58;for(const v of[-1,1]){const V=q=>q.map(([x,y])=>[x*v,y]);M.cut(c,G.strip(V([[-16,-300],[40,-380],[96,-520]]),58),{color:'#5a6e8e',to:'#2f3e5a',lift:9,rough:0});M.cut(c,G.strip(V([[14,-300],[104,-240],[150,-140],[120,-20]]),u=>lerp(62,30,u)),{color:'#5a6e8e',to:'#2f3e5a',lift:9,rough:0})}M.cut(c,G.ellipse(0,-300,46),{color:'#e8b64e',to:'#94601a',lift:9,rough:0});c.restore();M.cut(c,mv(svg(D.mini),0,34,.46),{color:'#fffdf6',to:'#e8d4ac',lift:5,rough:.2})}};
 [[212,1080,0,-7],[452,1040,1,5],[690,1062,0,-4],[920,1034,1,7]].forEach(([x,y,k,r],i)=>{const t=t2+.42+i*.13,n=free([-96,-96,96,262],paddleArt(k),{x,y,rot:r,z:40,order:25,lift:20,py:240});n.from(t,{y:'+=330',rot:r*4},.6,'back').sway({rot:2.4,y:4,period:2.3+i*.2,phase:i*.21});n.exit(k2-.2+i*.03,{y:'+=360'},.32,'in');S.sfx(t,'pop',.4)});
 // text-message pain surveys light up in their hands
 const phoneArt=c=>{M.cut(c,G.rrect(-46,-82,92,164,16),{color:'#1a2340',to:'#0a1024',lift:10,rough:.2,rim:1.4});path(c,G.rrect(-38,-70,76,140,9));c.fillStyle=lg(c,0,-70,0,70,[[0,'#fffdf0'],[.5,'#ffe6a6'],[1,'#ffc562']]);c.fill();M.cut(c,svg('M-30 -58 L22 -58 C28 -58 30 -54 30 -50 L30 -16 C30 -12 28 -8 22 -8 L-14 -8 L-26 4 L-24 -8 C-30 -8 -30 -12 -30 -16 L-30 -50 C-30 -54 -28 -58 -24 -58Z'),{color:'#3f73c4',to:'#2a54a0',lift:4,rough:.2});M.lines(c,[[[-20,-44],[20,-44]],[[-20,-32],[12,-32]],[[-20,-21],[17,-21]]],{color:'#ffffff',w:4,a:.9});M.lines(c,[[[-28,34],[28,34]]],{color:'#6e1f2e',w:5,a:.7});for(let i=0;i<=5;i++){c.fillStyle='#6e1f2e';c.beginPath();c.arc(-28+i*11.2,34,i===2?8:3.4,0,7);c.fill()}};
 [[204,1236,-9],[446,1252,6],[694,1240,-5],[924,1250,8]].forEach(([x,y,r],i)=>{const t=k2-.16+i*.09,g=S.glow({x,y,r:170,color:'#ffcf7a',a:.42,z:66,order:31}),n=free([-56,-92,56,92],phoneArt,{x,y,rot:r,z:66,order:32,lift:14,s:.94});n.from(t,{y:'+=190',rot:r*3},.45,'back').sway({rot:1.4,y:3,period:2.6,phase:i*.2});g.from(t+.12,{a:0},.3,'out');n.exit(e2-.24,{y:'+=420'},.36,'in');g.exit(e2-.24,{a:0},.2);S.sfx(t,'tick',.5)});
 // ================================================================ b2b  CLOSE. The curtain opens on one tooth leaving its socket, read off a brass log rule
 {const A=S.group({order:1});A.show(e2-.34).hide(t3+.45);
 const SC=.86,X0=448,LK=270,LY=v=>1150-LK*Math.log(v),OR=2.131,LOW=1.104,HI=4.113;
 drL.to(e2-.16,{x:-524},.52,'io').hide(t3+.45);drR.to(e2-.16,{x:1604},.52,'io').hide(t3+.45);pel2.exit(e2-.1,{y:'-=170'},.4,'in');S.sfx(e2-.12,'whoosh',.8);
 const sc=screen(448,930,{z:-240,pal:CRIM,seed:11,k:1.04}),j=K.jaw(S,{x:X0,y:1150,s:SC,neighbours:false,seed:7}),T=j.parts.tooth;
 // lift in tooth units: two tugs, then the rise that the rule reads
 const lf=S.group({m:0}),v=S.group({m:1}),lift=t=>lf.get('m',t)+(1150-LY(v.get('m',t)))/SC;lf.set(-1,{m:0}).to(s2-.05,{m:9},.22,'back').to(s2+.24,{m:2},.2,'sine').to(x2-.02,{m:20},.3,'back').to(x2+.4,{m:12},.3,'sine').to(o2-.1,{m:0},.6,'io');v.set(-1,{m:1}).to(o2-.1,{m:OR},v2-o2+.5,'back');
 const Tg=T.get.bind(T);T.get=(p,t)=>p==='y'?Tg('y',t)-lift(t):Tg(p,t);
 T.set(-1,{rot:0}).to(e2+.02,{rot:2.6},.2,'sine').to(e2+.22,{rot:-2.8},.24,'sine').to(e2+.46,{rot:2},.22,'sine').to(s2+.5,{rot:-2.2},.24,'sine').to(x2+.3,{rot:1.6},.24,'sine').to(o2,{rot:-1.4},.4,'sine').to(v2,{rot:.6},.5,'sine');
 // periodontal ligament fibres stretch and snap
 const out=svg(D.lowerMolar)[0],fib=[],r=rng(17);{let d=0;for(let i=1;i<out.length;i++){const[a,b]=[out[i-1],out[i]];d+=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<7.5||b[1]<34)continue;d=0;const e=out[(i+2)%out.length],l=Math.hypot(e[0]-a[0],e[1]-a[1])||1;let nx=(e[1]-a[1])/l,ny=-(e[0]-a[0])/l;if(nx*0+ny*0,(b[1]>315?ny<0:Math.abs(b[0])>60&&b[0]*nx<0&&Math.abs(b[0])>108))[nx,ny]=[-nx,-ny];fib.push({p:b,w:[b[0]+nx*10,b[1]+ny*10-5],L:16+r()*96,c:r(),k:r()*2-1})}}
 const fd=S.dyn((c,t)=>{const L=lift(t);c.lineCap='round';for(const f of fib){const x=f.p[0],y=f.p[1]-L,[X,Y]=f.w,col=f.c>.5?'#f3b79c':'#d9765c';if(L<f.L){const s=clamp(1-L/140,.35,1);c.strokeStyle='rgba(40,8,10,.45)';c.lineWidth=3.6*s;c.beginPath();c.moveTo(X+1.5,Y+2);c.quadraticCurveTo((X+x)/2+f.k*5,(Y+y)/2+2,x+1.5,y+2);c.stroke();c.strokeStyle=col;c.lineWidth=2.8*s;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo((X+x)/2+f.k*5,(Y+y)/2,x,y);c.stroke()}
   else{const q=clamp((L-f.L)/26),l=lerp(f.L*.45,11,E.out(q));c.strokeStyle=col;c.lineWidth=2.6;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+f.k*7,Y-l*.6,X+f.k*(6+8*q),Y-l);c.stroke();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+f.k*6,y+l*.6,x+f.k*(5+9*q),y+l*.9);c.stroke()}}},{});
 j.add(fd);j.kids.splice(j.kids.indexOf(j.parts.sockets[0])+1,0,j.kids.pop());
 const fc=forceps({x:0,y:26,sx:-1.02,sy:1.02,low:true});T.add(fc);fc.a.set(-1,{rot:4});fc.b.set(-1,{rot:-3});fc.squeeze(e2-.1,1,.16,'in');
 // its neighbour kept the tooth: filled canals, sealed access
 const N=K.tooth(S,{x:-398,y:0,s:1,pulp:'orange'}),so=svg(D.lowerMolar);const nb=S.group({x:0,y:0});nb.add(S.paper(mv(G.offset(so,16),-398,0),{color:'#fbeccb',to:'#e2be86',lift:4,thick:1,plies:0,rough:.5}),S.paper(mv(G.offset(so,9),-398,0),{color:'#6a3426',to:'#3d1c15',lift:0,thick:0,rim:0,plies:0,shadow:0,rough:.3}));
 const seal=S.paper('M-60 -277 C-40 -262 40 -262 58 -279 L64 -152 C40 -140 -40 -140 -66 -152Z',{color:'#dfe9f4',to:'#a9bdd6',lift:2,thick:0,plies:0,rough:.4,paint:c=>{M.cut(c,svg('M-60 -277 C-40 -262 40 -262 58 -279 L61 -214 C40 -206 -40 -206 -62 -214Z'),{color:'#fdfbf5',to:'#dfe6ee',lift:4,rough:.4});M.lines(c,[[[-54,-190],[54,-190]],[[-56,-172],[56,-172]]],{color:'#7c93b4',w:2,a:.5})}});N.add(seal);
 nb.kids.forEach(n=>0);j.add(nb,N);{const b=j.kids.indexOf(j.parts.bone);j.kids=j.kids.filter(n=>n!==nb);j.kids.splice(b+1,0,nb)}
 // brass rule, log scale 1 to 5
 const RX=940,rule=free([-78,-560,78,110],c=>{const y=v=>LY(v)-1150;M.cut(c,G.rrect(-66,y(5)-66,132,-y(5)+66+74,16),{color:'#d9a23c',to:'#8d5a16',lift:0,rough:.3,rim:1.8,paint:q=>{q.fillStyle=lg(q,-66,-500,66,60,BRASS);q.globalAlpha=.7;q.fillRect(-80,-640,160,800);q.globalAlpha=1;const L=[];for(let i=0;i<70;i++)L.push([[-66,-520+i*9],[66,-522+i*9]]);M.lines(q,L,{color:'#7a4a12',w:.8,a:.16})}});
   M.hole(c,G.rrect(-52,y(5)-26,104,-y(5)+52,8),{color:'#f9e2a4',to:'#e2b04c',depth:6,rough:.2});
   const L=[],Q=[];for(let i=0;i<=40;i++){const v=1+i*.1,b=i%10===0,m=i%5===0;(b?Q:L).push([[-52,y(v)],[b?-10:m?-24:-36,y(v)]])}M.lines(c,L,{color:'#3a2410',w:3,emboss:true});M.lines(c,Q,{color:'#1a1424',w:6,emboss:true});for(let v=1;v<=5;v++)txt(c,v,22,y(v)+17,50,{color:'#1a1424',w:800});
   for(const Y of[y(5)-46,56])for(const x of[-46,46]){M.cut(c,G.ellipse(x,Y,8),{color:'#ffeab0',to:'#b67a22',lift:3,rough:0});M.lines(c,[[[x-5,Y+3],[x+5,Y-3]]],{color:'#5a3a10',w:2})}},{x:RX,y:1150,z:12,lift:22});
 rule.from(o2-.34,{y:'+=620'},.55,'soft');S.sfx(o2-.3,'slide',.7);
 const ci=S.paper(G.rrect(RX-96,LY(HI),22,LY(LOW)-LY(HI),8),{color:'#ff8a72',to:'#c8303a',lift:9,thick:3,rough:.3,rim:1.4,z:14,px:RX-85,py:LY(OR)}).from(v2+.3,{sy:.02},.5,'out');
 const ciT=S.group({x:RX-86,y:LY(HI)-74,z:14});ciT.add(S.text('95% CI',{size:36,color:'#ffe9c8',align:'right',lift:4,x:0,y:0}),S.text('1.1 to 4.1',{size:36,color:'#ffe9c8',align:'right',lift:4,x:0,y:42}));ciT.from(v2+.45,{a:0,x:'+=24'},.35,'out');
 // slider: the number rides level with the neck of the tooth
 const sl=S.group({x:0,y:0,z:18}),sg=sl.get.bind(sl);sl.get=(p,t)=>p==='y'?LY(v.get('m',t)):sg(p,t);
 sl.add(free([610,-20,940,20],c=>{M.cut(c,svg('M622 0 L650 -8 L892 -8 L928 0 L892 8 L650 8Z'),{color:'#ffe9b0',to:'#c98f2e',lift:0,rough:.2,rim:1.3});M.cut(c,G.rrect(866,-16,20,32,4),{color:'#ffe9b0',to:'#b67a22',lift:4,rough:.2})},{lift:12}));
 const num=S.counter({x:744,y:-78,size:158,dp:1,from:1,color:'#fff6dc',weight:800,lift:12,thick:4}),ng=num.get.bind(num);num.get=(p,t)=>p==='v'?Math.round(Math.min(v.get('m',t),OR+.04)*10-.001)/10:ng(p,t);
 sl.add(num,S.text('odds ratio',{x:746,y:38,size:40,color:'#ffdf9e',lift:5}));sl.show(o2-.12).from(o2-.12,{a:0},.2,'out');S.sfx(o2+.05,'whoosh',.6);S.sfx(v2+.1,'tear',.5);
 const pS=plate('Simple extraction',{x:X0+20,y:1284,size:36,metal:'steel',z:16}).from(s2-.1,{y:'+=140'},.45,'back');S.sfx(s2,'tap',.5);
 // the reference: level 1 runs from the treated tooth to the rule
 const ref=free([0,-12,900,12],c=>{for(let x=8;x<RX-90;x+=30)M.cut(c,G.rrect(x,-4,19,8,3),{color:'#ffe19a',to:'#d99a2c',lift:3,rough:.2})},{y:1150,z:15,dir:'right',lift:6}).set(-1,{wipe:0}).to(n2-.22,{wipe:1},.45,'out');
 const pR=plate('Root canal',{x:176,y:1208,size:36,z:17}).from(n2-.12,{s:.3,a:0},.4,'back');S.sfx(n2-.05,'thud',.6);
 const gl=S.glow({x:106,y:1010,r:340,color:'#ffb347',a:.5}).from(n2-.1,{a:0},.4,'out');
 A.add(sc,j,gl,ref,rule,ci,ciT,sl,pS,pR);
 S.cam.to(e2-.2,{s:1.05,x:-14,y:10},.05,'io').to(o2-.3,{s:1,x:0,y:0},1.6,'io');}
 // ================================================================ b3  FRONTAL. Ten boards slam across the stage: the wall is the scale, one board = one point
 {const PT=65,Z0=1296,a3=at('b3','averages'),c3=at('b3','close'),d3=at('b3','next'),w3=at('b3','widest'),g3=at('b3','one'),q3=at('b3','ten'),t4=B.b4.t0;
 const A=S.group({order:9});A.show(t3-.42).hide(t4+.3);
 const WOOD=[['#2f5e6b','#22454f'],['#376b78','#284f5b'],['#2b5561','#1f3f49'],['#3c7280','#2b5562'],['#32626f','#244954']];
 const boardArt=i=>c=>{const r=rng(40+i),[a,b]=WOOD[(i*3)%5],s=[[[-82,2+r()*2],[300,1],[760,3],[1162,1+r()*2],[1162,PT-2],[700,PT-1-r()*2],[240,PT-2],[-82,PT-1]]];
  M.cut(c,s,{color:a,to:b,lift:0,rough:.8,seed:i+1,rim:1.5,paint:q=>{const L=[],K2=[];for(let k=0;k<13;k++){const y=4+k*4.8+r()*2,p=[];const kx=r()*1200-60,am=6+r()*9;for(let x=-90;x<1170;x+=24)p.push([x,y+Math.sin(x/170+k)*2+am*Math.exp(-(((x-kx)/70)**2))*(k%2?1:-1)]);(k%3?L:K2).push(p)}M.lines(q,L,{color:'#0d2630',w:1.7,a:.42,emboss:.18});M.lines(q,K2,{color:'#8fc6d0',w:1.4,a:.22});
   for(let k=0;k<2;k++){const x=120+r()*820,y=16+r()*32;for(let m=4;m>0;m--){q.strokeStyle=`rgba(10,32,40,${.25+m*.05})`;q.lineWidth=1.8;q.beginPath();q.ellipse(x,y,m*6,m*2.6,0,0,7);q.stroke()}}q.fillStyle='rgba(6,18,26,.34)';q.fillRect(-90,PT-9,1270,12);q.fillStyle='rgba(190,230,236,.16)';q.fillRect(-90,0,1270,5)}});
  for(const x of[26,1052])for(const y of[17,PT-17]){M.cut(c,G.ellipse(x,y,5.4),{color:'#c9d4e2',to:'#5b6d88',lift:2.5,rough:0})}};
 // stencilled numbers are cut through; lamps behind them light up on "ten"
 const boards=[];for(let i=0;i<10;i++){const y=Z0-(i+1)*PT,g=S.group({x:0,y,z:-90}),n=free([-84,-4,1164,PT+4],boardArt(i),{lift:9,res:1});g.add(n);const v=i%2?1:-1,t=t3-.4+i*.05;g.set(-1,{x:v*1260}).to(t,{x:0},.34,'out').to(t+.34,{x:v*7},.05,'sine').to(t+.39,{x:0},.12,'sine');if(i%3===0)S.sfx(t+.28,'thud',.55);
   const num=S.dyn((c,tt)=>{const L=clamp((tt-(g3+.42+i*.075))/.16),lit=i<1?clamp((tt-a3)/.3):0,k=Math.max(L,lit*0);c.font=font(i===9?50:46,800);c.textAlign='center';c.textBaseline='alphabetic';const X=994;c.fillStyle='rgba(4,14,20,.9)';c.fillText(i+1,X,PT-15);if(k>0){c.globalAlpha*=k;c.fillStyle='#ffe28c';c.fillText(i+1,X,PT-15);c.globalCompositeOperation='screen';c.fillStyle=rgd(c,X,PT/2,2,74,[[0,'rgba(255,190,84,.62)'],[1,'rgba(255,150,40,0)']]);c.fillRect(X-80,-46,160,160);c.globalCompositeOperation='source-over'}c.strokeStyle='rgba(170,220,228,.35)';c.lineWidth=1.4;c.strokeText(i+1,X-1,PT-16)});g.add(num);A.add(g);boards.push(g)}
 // warm pool of light over the boards
 A.add(S.dyn((c,t)=>{c.globalCompositeOperation='screen';c.fillStyle=rgd(c,520,1080,60,640,[[0,'rgba(255,196,110,.34)'],[.5,'rgba(255,170,90,.12)'],[1,'rgba(255,150,80,0)']]);c.fillRect(-80,560,1240,880)},{z:-80}).from(t3+.1,{a:0},.6,'out'));
 // stage floor
 const fl=free([-84,Z0-4,1164,1440],c=>{M.cut(c,G.rect(-84,Z0,1248,150),{color:'#6a4229',to:'#2f1a16',lift:0,rough:.6,rim:1.4,paint:q=>{const L=[];for(let i=-16;i<=16;i++)L.push([[540+i*72,Z0],[540+i*112,Z0+150]]);M.lines(q,L,{color:'#1d0f0d',w:3.4,a:.8,emboss:.25});const r=rng(8),G2=[];for(let i=0;i<60;i++){const x=r()*1200-60,y=Z0+10+r()*120;G2.push([[x,y],[x+(x-540)*.05+20,y+18]])}M.lines(q,G2,{color:'#d9a066',w:1.4,a:.3})}})},{z:-20,lift:14});fl.from(t3-.36,{y:'+=170'},.4,'out');A.add(fl);
 // exact stacks: one sheet = a tenth of a point
 const stackArt=(n,cols,sd)=>c=>{const h=PT/10,r=rng(sd);for(let i=0;i<n;i++){const o=(r()-.5)*7,y=Z0-(i+1)*h,[a,b]=cols[i%cols.length];M.cut(c,[[[-210+o,y+.4],[210+o,y+.4],[210+o,y+h],[-210+o,y+h]]],{color:a,to:b,lift:i?3:0,rough:0,rim:.9,seed:i+sd})}
  // side band every whole point
  for(let k=1;k<=n/10;k++){const y=Z0-k*PT;M.lines(c,[[[-207,y],[207,y]]],{color:'#2a1408',w:3,a:.75})}};
 const GOLDS=[['#ffe19a','#e2ac45'],['#f3c25a','#cf9330'],['#ffd57e','#d99f3c']],STEELS=[['#eef3f8','#b9c6d7'],['#cfd9e5','#93a5bd'],['#e0e8f0','#a7b6ca']];
 const XL=286,XR=742,mk=(n,cols,x,sd)=>free([-222,Z0-n*PT/10-2,222,Z0+2],stackArt(n,cols,sd),{x,z:10,lift:20,sh:.6});
 const bL=mk(17,GOLDS,XL,5),bR=mk(27,STEELS,XR,9);
 bL.set(-1,{wipe:0}).to(a3-.06,{wipe:1},.5,'out');bR.set(-1,{wipe:0}).to(c3-.16,{wipe:1},.6,'out');S.sfx(a3,'slide',.6);S.sfx(c3-.1,'slide',.6);
 const pL=plate('Root canal',{x:XL,y:Z0-52,size:38,z:14}).from(a3+.12,{s:.3,a:0},.36,'back'),pR=plate('Surgical extraction',{x:XR,y:Z0-52,size:38,z:14,metal:'steel'}).from(c3+.02,{s:.3,a:0},.36,'back');
 const big=(s,x,h,c1,c2)=>{const g=S.group({x,y:Z0-h*PT/1,z:12});g.add(S.text(s,{size:206,x:0,y:-76,color:c1,to:c2,weight:800,lift:16,thick:6}));return g};
 const nL=big('1.7',XL,1.7,'#fff0c4','#ffd06a').from(a3+.2,{s:.2,a:0},.5,'back'),nR=big('2.7',XR,2.7,'#ffffff','#c3d0e0').from(c3+.12,{s:.2,a:0},.5,'back');S.sfx(a3+.25,'pop',.6);S.sfx(c3+.18,'pop',.6);
 // the day-one board drops on its ropes
 const day=sign('Day 1',{x:512,y:560,z:24});
 day.set(-1,{y:330}).show(d3-.2).to(d3-.16,{y:600},.6,'back').sway({rot:1.6,period:2.6});S.sfx(d3-.1,'drop',.6);
 // the gap: a dashed level across to the lower stack, then the one-point board drops into it
 const gy=Z0-2.7*PT,lev=free([XL-214,gy-6,XR-214,gy+6],c=>{for(let x=XL-206;x<XR-226;x+=30)M.cut(c,G.rrect(x,gy-4,19,8,3),{color:'#fff0c4',to:'#ffcf6a',lift:3,rough:.2})},{z:9,dir:'left',lift:6}).set(-1,{wipe:0}).to(w3-.1,{wipe:1},.5,'out').exit(g3-.1,{a:0},.15);
 const one=free([-222,-4,222,PT+4],c=>{M.cut(c,[[[-212,1],[212,0],[212,PT],[-212,PT]]],{color:'#ffb347',to:'#d9711c',lift:0,rough:.5,rim:1.8,paint:q=>{const L=[];for(let k=0;k<10;k++){const p=[];for(let x=-220;x<=220;x+=22)p.push([x,5+k*6.2+Math.sin(x/70+k)*2]);L.push(p)}M.lines(q,L,{color:'#7a3208',w:1.6,a:.34,emboss:.25})}});for(const x of[-192,192])M.cut(c,G.ellipse(x,PT/2,6),{color:'#fff0c4',to:'#a56c1c',lift:2.5,rough:0});txt(c,'1 point',0,PT/2+18,52,{color:'#3a1206',w:800})},{x:XL,y:gy,z:13,lift:20});
 one.from(g3-.3,{y:Z0-10*PT-90,rot:-5},.4,'in').to(g3+.1,{sy:.86},.07,'out').to(g3+.17,{sy:1},.16,'back');S.sfx(g3+.1,'thud',.9);
 nL.to(g3+.06,{y:Z0-2.7*PT-34},.13,'out').to(g3+.19,{y:Z0-2.7*PT},.18,'in');nR.to(g3+.1,{y:'-=9'},.07,'out').to(g3+.17,{y:'+=9'},.14,'in');S.sfx(q3-.3,'tick',.5);
 A.add(lev,bL,bR,one,pL,pR,nL,nR,day);
 // ropes and a sandbag close to us
 const bag=free([-150,-520,150,250],c=>{const L=[];M.cut(c,G.rect(-7,-516,14,560),{color:'#d8b27a',to:'#8a5f2c',lift:8,rough:.3});for(let i=0;i<56;i++)L.push([[-7,-512+i*10],[7,-504+i*10]]);M.lines(c,L,{color:'#5a3a18',w:2.6,a:.7});M.cut(c,svg('M-30 30 C-16 44 16 44 30 30 L38 62 C92 88 128 150 116 196 C104 238 -104 238 -116 196 C-128 150 -92 88 -38 62Z'),{color:'#a98352',to:'#4e3620',lift:18,rough:1.6,rim:1.6,paint:q=>{const W=[];for(let i=0;i<26;i++)W.push([[-130,44+i*8],[0,50+i*8],[130,43+i*8]]);for(let i=0;i<34;i++)W.push([[-130+i*8,30],[-128+i*8,250]]);M.lines(q,W,{color:'#2e1d10',w:1.1,a:.32});M.lines(q,[[[-34,66],[-66,120],[-78,200]],[[34,66],[64,120],[80,200]],[[0,70],[4,140],[0,226]]],{color:'#2a180c',w:4,a:.5,emboss:.25})}});M.cut(c,G.rrect(-36,46,72,17,7),{color:'#d8b27a',to:'#7a5226',lift:7,rough:.4});const X=[];for(let i=0;i<7;i++)X.push([[-42+i*13,150],[-32+i*13,166]]);M.lines(c,X,{color:'#e8c890',w:3.4,a:.8})},{x:2,y:776,z:84,lift:34,py:-500,shade:.34});
 bag.from(t3-.1,{y:'-=520'},.8,'back').sway({rot:1.8,period:3.4});A.add(bag);
 S.cam.to(t3-.1,{s:1.09,x:6,y:46},1.1,'io').to(g3+.2,{s:1,x:0,y:0},1.15,'io');}
 // ================================================================ b4  MIDDLE. Chairside in a pale tiled surgery: two backlit shadows, a patient, and the fear that falls away
 {const t4=B.b4.t0,s4=at('b4','survey'),x4=at('b4','extraction'),h4=at('b4','hurt'),m4=at('b4','more'),c4=at('b4','chair'),k4=at('b4','most'),r4=at('b4','root'),p4=at('b4','patients'),e4=at('b4','expected'),t5=B.b5.t0;
 const A=S.group({order:11});A.show(t4-.42).hide(t5+.4);A.set(-1,{x:1290}).to(t4-.38,{x:0},.6,'io');S.sfx(t4-.36,'whoosh',.8);
 // glazed tiles, dado rail, lino floor, door jamb on the leading edge
 const wall=free([-128,560,1164,1440],c=>{M.cut(c,G.rect(-84,560,1248,880),{color:'#c4d8e3',to:'#8fb0c4',lift:0,rough:0});const r=rng(12);
  for(let j=0;j<10;j++)for(let i=-1;i<10;i++){const w=134,h=62,x=i*w+(j%2?67:0)-20,y=606+j*(h+5);if(y>1190)continue;M.cut(c,G.rrect(x,y,w-6,h,5),{color:mix('#eaf3f7','#d2e2eb',r()),to:mix('#c3d6e1','#abc5d4',r()),lift:3,rough:.25,rim:1.2,paint:q=>{q.fillStyle='rgba(255,255,255,.22)';q.beginPath();q.moveTo(x+8,y+6);q.lineTo(x+52,y+6);q.lineTo(x+30,y+h-8);q.lineTo(x+8,y+h-8);q.fill()}})}
  M.cut(c,G.rect(-84,1186,1248,22),{color:'#3f7f86',to:'#285a63',lift:6,rough:.3});M.cut(c,G.rect(-84,1212,1248,8),{color:'#e8b64e',to:'#b67a22',lift:3,rough:.2});
  M.cut(c,G.rect(-84,1236,1248,210),{color:'#6f8ea3',to:'#2e4a63',lift:9,rough:.3});
  for(let j=0;j<4;j++)for(let i=-9;i<9;i++)if((i+j)%2){const y0=1244+[0,24,58,104][j],y1=1244+[24,58,104,170][j],q=(x,y)=>540+(x*108)*(1+(y-1244)/330);c.fillStyle=j%2?'rgba(214,230,240,.34)':'rgba(222,236,244,.36)';c.beginPath();c.moveTo(q(i,y0),y0);c.lineTo(q(i+1,y0),y0);c.lineTo(q(i+1,y1),y1);c.lineTo(q(i,y1),y1);c.fill()}
  M.cut(c,G.rect(-128,560,44,880),{color:'#f2f6f8',to:'#9fb6c6',lift:12,rough:.3,rim:2})},{lift:26,z:-120,res:1});
 // X-ray light box: glowing bays, plain shadows, then the steel frame in front so the shadows are cropped by it
 const bay=[[68,664,342,336],[424,664,342,336]],lit=free([60,640,780,1010],c=>{for(const[x,y,w,h]of bay){c.fillStyle=rgd(c,x+w/2,y+h/2,20,260,[[0,'#ffffff'],[.6,'#e6f3fb'],[1,'#b4d3e6']]);c.fillRect(x-4,y-4,w+8,h+8);M.lines(c,[0,1,2,3].map(i=>[[x,y+40+i*82],[x+w,y+40+i*82]]),{color:'#8fb4cc',w:1.4,a:.4})}},{shadow:0,lift:0,z:-110});
 const dark=S.dyn((c,t)=>{const k=t<s4-.42?1:t<s4-.34?.25:t<s4-.28?.8:0;if(k){c.fillStyle=`rgba(24,44,70,${.62*k})`;c.fillRect(60,640,720,366)}},{z:-110});S.sfx(s4-.4,'tick',.6);
 const frame=free([-10,560,846,1050],c=>{M.cut(c,[...G.rrect(34,572,768,456,18),...G.rrect(68,664,342,336,8),...G.rrect(424,664,342,336,8)],{color:'#aebccd',to:'#6d809b',lift:0,rough:.3,rim:1.8,paint:q=>{q.globalAlpha=.8;q.fillStyle=lg(q,34,572,802,1028,STEEL);q.fillRect(0,540,860,520);q.globalAlpha=1;const L=[];for(let i=0;i<60;i++)L.push([[30,576+i*7.6],[806,574+i*7.6]]);M.lines(q,L,{color:'#4c5f7c',w:.8,a:.18})}});
  for(const b of bay){c.save();c.lineWidth=3;c.strokeStyle='rgba(30,44,70,.6)';path(c,G.rrect(b[0],b[1],b[2],b[3],8));c.stroke();c.restore()}for(const[x,y]of[[51,1012],[785,1012],[417,1012]]){M.cut(c,G.ellipse(x,y,7),{color:'#eef3f8',to:'#7f90aa',lift:3,rough:0});M.lines(c,[[[x-4,y+3],[x+4,y-3]]],{color:'#33425c',w:1.8})}},{z:-96,lift:16,res:1});
 const base=1000,rs=mkPlain('rct',{x:239,y:base-326*.4,sx:.4,sy:.4,z:-104}),xs=mkPlain('ext',{x:595,y:base-326*.4,sx:.4,sy:.4,z:-104});
 for(const[n,t]of[[rs,s4-.1],[xs,x4-.12]]){n.set(-1,{y:base,sy:0}).show(t-.02).to(t,{y:base-326*.4,sy:.4},.5,'back')}S.sfx(x4-.1,'slide',.5);
 xs.to(h4-.08,{sx:.455,sy:.455,y:base-326*.455},.32,'back').to(m4-.08,{sx:.51,sy:.51,y:base-326*.51},.36,'back');S.sfx(h4-.05,'thud',.5);S.sfx(m4-.05,'thud',.7);
 // extraction shadow drops out, the finding is behind it
 xs.to(k4-.32,{sy:0,y:base},.26,'in').hide(k4-.05);
 const pct=S.group({x:595,y:0,z:-103});const ct=S.counter({x:0,y:778,size:142,suffix:'%',from:0,color:'#c8571a',to:'#e88a2e',weight:800,lift:7,thick:4});ct.to(k4-.02,{v:92},.7,'out');pct.add(ct,S.text('hurt less',{x:8,y:898,size:43,color:'#1a2756',weight:800,lift:3}),S.text('than expected',{x:8,y:948,size:43,color:'#1a2756',weight:800,lift:3}));pct.show(k4-.1).from(k4-.1,{a:0},.18,'out');S.sfx(k4,'whoosh',.5);
 const glow=S.dyn((c,t)=>{const k=clamp((t-k4+.05)/.4);if(!k)return;c.globalCompositeOperation='screen';c.globalAlpha=k;c.fillStyle=rgd(c,595,830,20,240,[[0,'rgba(255,196,96,.55)'],[1,'rgba(255,170,60,0)']]);c.fillRect(424,664,342,336);c.globalCompositeOperation='multiply';c.fillStyle='rgba(255,226,166,.75)';c.fillRect(424,664,342,336)},{z:-109});
 const pl=plate('Root canal',{x:239,y:1028,size:32,z:-90}).from(x4-.2,{s:.3,a:0},.36,'back'),px=plate('Extraction',{x:536,y:1028,size:32,z:-90,metal:'steel'}).from(x4-.08,{s:.3,a:0},.36,'back');
 px.exit(k4-.2,{y:'+=90',a:0},.25,'in');
 // the chair: coral hide, stitched, on a steel lift
 const COR=['#e8705c','#9b3230'],chair=free([-90,1020,1010,1360],c=>{
  M.cut(c,G.ellipse(470,1318,150,20),{color:'#dfe7f0',to:'#7d8fa9',lift:9,rough:.3,rim:1.6});M.cut(c,G.rrect(428,1226,84,96,10),{color:'#c2cedd',to:'#74869f',lift:8,rough:.2,paint:q=>{q.fillStyle=lg(q,428,0,512,0,STEEL);q.fillRect(420,1220,100,110);const L=[];for(let i=0;i<7;i++)L.push([[428,1250+i*11],[512,1250+i*11]]);M.lines(q,L,{color:'#3a4a66',w:2.4,a:.6,emboss:.3})}});
  M.cut(c,G.strip([[806,1120],[846,1098],[884,1080]],20),{color:'#c2cedd',to:'#74869f',lift:7,rough:.2});
  M.cut(c,G.strip([[486,1244],[640,1192],[812,1118]],[34,30]),{color:'#43586f',to:'#22344c',lift:8,rough:.3});
  const cush=(pts,w)=>{const s=G.strip(pts,w);M.cut(c,s,{color:COR[0],to:COR[1],lift:12,rough:.7,rim:2,paint:q=>{const L=[];for(let i=0;i<60;i++){const x=-80+i*18;L.push([[x,1000],[x-26,1340]])}M.lines(q,L,{color:'#7a2426',w:2,a:.2,emboss:.2})}});const P2=G.offset(s,-9)[0],st=[];for(let i=0;i<P2.length-1;i+=2)st.push([P2[i],P2[i+1]]);M.lines(c,st,{color:'#ffd9c2',w:2.2,a:.75})};
  cush([[-40,1238],[90,1234],[230,1236],[360,1246],[500,1240]],[44,70]);cush([[470,1240],[560,1216],[690,1162],[812,1100]],[72,62]);
  M.cut(c,G.tf(G.rrect(-58,-24,116,48,20),{x:898,y:1068,rot:-28}),{color:COR[0],to:COR[1],lift:10,rough:.6,rim:2});
  for(const[x,y]of[[150,1236],[300,1241],[620,1192],[740,1138]]){M.cut(c,G.ellipse(x,y,6),{color:'#ffc7b0',to:'#a8423a',lift:2.5,rough:0})}},{z:0,lift:20,res:1});
 const pt=S.group({x:0,y:0,z:8});
 // patient: jeans, shoes, shirt, bib, open mouth, amber glasses
 const body=free([-10,1000,880,1260],c=>{const leg=(p,w,k)=>M.cut(c,G.strip(p,w),{color:mix('#3d5f93','#16264a',k),to:mix('#22386a','#101c3a',k),lift:9,rough:.8,rim:1.6,paint:q=>{const L=[];for(let i=0;i<90;i++)L.push([[-20+i*7,1080],[-60+i*7,1280]]);M.lines(q,L,{color:'#a9c0e6',w:1,a:.16})}});
  const shoe=(x,y,k,rot)=>{const f=s=>mv(svg(s),x,y,k,rot);M.cut(c,f('M-22 30 C-26 0 -24 -40 -14 -58 C-2 -66 16 -58 20 -40 C24 -10 30 14 40 26 L40 38 L-22 38Z'),{color:'#f6f1e4',to:'#c9bda6',lift:8,rough:.5,rim:1.5});M.cut(c,f('M-24 34 L42 34 L42 46 L-24 46Z'),{color:'#e8705c',to:'#a53c38',lift:4,rough:.3});M.lines(c,[0,1,2].map(i=>f(`M-16 ${-34+i*17} L12 ${-28+i*17} L12 ${-27+i*17} L-16 ${-33+i*17}Z`)[0]),{color:'#7c6a50',w:2.4})};
  leg([[540,1178],[420,1160],[300,1140],[200,1164],[104,1192]],[96,42],.45);shoe(66,1172,.78,-82);leg([[540,1192],[410,1184],[286,1152],[186,1184],[90,1210]],[104,46],0);M.lines(c,[[[300,1128],[318,1160],[312,1190]],[[270,1136],[290,1164]]],{color:'#0e1a38',w:3,a:.5});shoe(48,1196,.84,-80);
  const shirt=svg('M494 1238 C478 1190 500 1146 540 1130 C610 1096 690 1040 756 1018 C790 1008 822 1030 826 1064 C828 1100 790 1130 744 1156 C680 1192 590 1236 494 1238Z');M.cut(c,shirt,{color:'#f0b54a',to:'#b8731f',lift:11,rough:.8,rim:2,paint:q=>{const L=[];for(let i=0;i<34;i++)L.push([[470+i*12,1000],[520+i*12,1250]]);M.lines(q,L,{color:'#fff0c4',w:5,a:.28});M.lines(q,[[[560,1132],[590,1170],[596,1210]],[[640,1090],[664,1130],[660,1176]],[[520,1160],[552,1190],[556,1226]]],{color:'#7a4310',w:4,a:.4,emboss:.2})}});
  M.cut(c,G.strip([[772,1062],[822,1036]],[62,52]),{color:'#c98a62',to:'#8d5236',lift:5,rough:.4});
  const bib=svg('M628 1064 L752 1006 C776 1024 786 1048 786 1072 L668 1142 C640 1124 628 1096 628 1064Z');M.cut(c,bib,{color:'#dff0fa',to:'#94bfdc',lift:8,rough:.5,rim:1.8,paint:q=>{const L=[];for(let i=0;i<26;i++){L.push([[600+i*9,1000],[640+i*9,1160]]);L.push([[600,1000+i*9],[800,960+i*9]])}M.lines(q,L,{color:'#ffffff',w:1.3,a:.55});M.lines(q,[G.offset(bib,-9)[0]],{color:'#5f93b8',w:2,a:.6})}});
  const ch=[[752,1010],[772,998],[794,996],[812,1006]];for(let i=0;i<18;i++){const u=i/17*3,k=Math.min(2,Math.floor(u)),f=u-k,x=lerp(ch[k][0],ch[k+1][0],f),y=lerp(ch[k][1],ch[k+1][1],f);M.cut(c,G.ellipse(x,y,3.6),{color:'#f4f8fc',to:'#7f90aa',lift:1.6,rough:0})}M.cut(c,mv(svg('M-10 -7 L8 -9 L14 0 L8 9 L-10 7Z'),748,1016,1.1,-20),{color:'#d9e2ec',to:'#6d809b',lift:3,rough:.2})},{lift:16,res:1});
 const head=S.group({x:842,y:1012,rot:62});head.add(free([-112,-120,112,124],c=>{M.cut(c,svg('M-30 90 C-10 84 6 76 14 64 L52 40 L80 96 L22 118Z'),{color:'#b87a54',to:'#8d5236',lift:3,rough:.3});
  M.cut(c,svg('M8 -84 C-30 -86 -56 -66 -62 -36 C-64 -26 -64 -20 -68 -12 C-74 -2 -88 10 -86 17 C-84 22 -75 22 -72 24 C-70 28 -73 31 -76 35 C-79 39 -76 44 -69 46 L-38 52 L-64 66 C-71 69 -71 74 -66 77 C-64 81 -68 86 -64 92 C-56 101 -40 102 -28 97 C-10 91 4 80 14 68 C40 66 62 52 68 20 C74 -20 66 -50 50 -66 C38 -78 24 -83 8 -84Z'),{color:'#dba27a',to:'#a7683f',lift:9,rough:.4,rim:1.8,paint:q=>{q.fillStyle=rgd(q,-36,28,2,34,[[0,'rgba(214,96,74,.42)'],[1,'rgba(214,96,74,0)']]);q.fillRect(-90,-20,110,100)}});
  M.cut(c,svg('M-68 47 L-39 52 L-62 65 C-54 58 -56 53 -68 47Z'),{color:'#5a1a1e',to:'#2c0a10',lift:0,rough:0});M.lines(c,[[[-66,47],[-50,50]]],{color:'#fffdf6',w:4});M.lines(c,[[[-78,37],[-71,45],[-60,47]],[[-60,66],[-68,72]]],{color:'#b0504a',w:4.5,a:.9});
  M.cut(c,svg('M-58 -50 C-52 -88 -14 -106 22 -100 C64 -94 90 -58 86 -14 C84 16 74 38 58 48 C52 34 50 18 46 6 C40 -2 32 0 28 8 C30 -18 20 -36 2 -46 C-18 -54 -40 -48 -58 -50Z'),{color:'#3a2622',to:'#140c12',lift:7,rough:.7,rim:1.7,paint:q=>{const L=[];for(let i=0;i<22;i++)L.push(G.smooth([[-56+i*3,-50-i*1.2],[-20+i*4,-88+i*2],[30+i*2.6,-78+i*5],[60+i*.8,-20+i*3]],false)[0]);M.lines(q,L,{color:'#8d5c42',w:1.7,a:.5})}});
  M.cut(c,G.ellipse(36,20,13,20),{color:'#cf9168',to:'#96573a',lift:5,rough:.3});M.lines(c,[G.arc(37,20,8,11,-120,130,12)],{color:'#7a4028',w:3,a:.7});M.lines(c,[[[-60,-34],[-44,-40],[-28,-35]]],{color:'#2a1714',w:6});
  M.cut(c,G.strip([[-22,-12],[10,-4],[34,4]],7),{color:'#2b3d5c',to:'#152238',lift:4,rough:.1});c.save();c.globalAlpha=.9;M.cut(c,svg('M-82 -20 C-62 -30 -34 -30 -16 -20 C-14 4 -26 18 -42 19 C-62 20 -78 8 -82 -20Z'),{color:'#ffcf6a',to:'#f08a2a',lift:6,rough:.2,rim:2,paint:q=>{q.fillStyle='rgba(255,255,255,.55)';q.beginPath();q.moveTo(-70,-20);q.lineTo(-54,-23);q.lineTo(-50,12);q.lineTo(-60,10);q.fill()}});c.restore();M.lines(c,[svg('M-82 -20 C-62 -30 -34 -30 -16 -20 C-14 4 -26 18 -42 19 C-62 20 -78 8 -82 -20Z')[0]],{color:'#7a3d10',w:3})},{lift:14,res:1.4}));
 // arm on the rest: the hand grips, then lets go
 const rest=free([400,1130,660,1250],c=>{M.cut(c,G.rrect(560,1166,18,70,5),{color:'#c2cedd',to:'#74869f',lift:5,rough:.2});M.cut(c,G.strip([[438,1186],[520,1172],[626,1160]],[30,26]),{color:'#43586f',to:'#1f3048',lift:9,rough:.4,rim:1.8})},{z:12});
 const arm=S.group({x:712,y:1092,z:14});arm.add(free([-250,-50,50,130],c=>{const skin={color:'#dba27a',to:'#a7683f'};M.cut(c,G.strip([[-96,76],[-150,68],[-206,62]],[38,30]),{...skin,lift:7,rough:.4,rim:1.6});
  M.cut(c,G.strip([[0,0],[-52,46],[-104,78]],[68,48]),{color:'#f6c25c',to:'#b06a1a',lift:10,rough:.7,rim:2,paint:q=>{const L=[];for(let i=0;i<16;i++)L.push([[-130+i*12,-40],[-90+i*12,130]]);M.lines(q,L,{color:'#fff0c4',w:5,a:.28});M.lines(q,[[[-40,30],[-56,56]],[[-70,44],[-84,80]]],{color:'#7a4310',w:3,a:.4})}});M.cut(c,G.strip([[-86,96],[-104,56]],12),{color:'#c9831f',to:'#8d5310',lift:4,rough:.3})},{lift:12}));
 const hand=S.group({x:-204,y:62});hand.add(free([-60,-34,30,44],c=>{const f=(x,y,l,rt)=>M.cut(c,mv(G.rrect(-7,0,14,l,7),x,y,1,rt),{color:'#dba27a',to:'#96573a',lift:4,rough:.2,rim:1.4});M.cut(c,svg('M20 -16 C0 -24 -28 -22 -40 -8 C-46 4 -36 14 -20 16 L16 14Z'),{color:'#e0aa82',to:'#b0704a',lift:5,rough:.3,rim:1.5});f(-34,0,30,10);f(-20,6,30,4);f(-6,8,28,-2);f(7,8,24,-8)},{lift:8}));hand.set(-1,{rot:14,y:52}).to(h4-.1,{rot:0,y:62},.18,'out').to(m4,{rot:-5},.2,'out').to(e4+.35,{rot:15,y:52},.7,'soft');arm.add(hand);
 pt.add(rest,body,head,arm);
 // on "chair" the whole seat tips back a little
 const seat=S.group({x:470,y:1240});for(const n of[chair,pt]){n.set(-1,{x:-470,y:-1240})}seat.add(chair,pt);seat.set(-1,{rot:-2.4}).to(c4-.1,{rot:1.1},.75,'io');S.sfx(c4-.08,'slide',.5);
 head.set(-1,{rot:58}).to(h4,{rot:66},.25,'back').to(c4+.6,{rot:62},.5,'io').to(p4,{rot:52},.3,'back').to(e4+.4,{rot:64},.7,'soft');
 // the operating light, cropped by the corner, and its warm cone on the open mouth
 const lamp=S.group({x:948,y:716,z:46});const cone=S.dyn((c,t)=>{const k=t<t4+.34?0:t<t4+.4?.5:t<t4+.46?.15:.9+.05*Math.sin(t*5);if(!k)return;c.globalCompositeOperation='screen';c.globalAlpha=k;const p=(a,b)=>{c.fillStyle=lg(c,930,740,806,1010,[[0,`rgba(255,232,170,${a})`],[.75,`rgba(255,214,130,${a*.55})`],[1,'rgba(255,200,110,0)']]);path(c,[b]);c.fill()};p(.55,[[838,690],[1010,772],[912,1062],[768,1014]]);p(.4,[[868,704],[984,760],[876,1042],[790,1014]]);c.fillStyle=rgd(c,836,992,8,132,[[0,'rgba(255,226,150,.5)'],[1,'rgba(255,200,110,0)']]);c.fillRect(700,860,272,264)},{z:40});
 lamp.add(free([-170,-190,260,130],c=>{for(const[p,w]of[[[[40,-20],[96,-110],[210,-150]],26],[[[210,-150],[260,-180]],30]])M.cut(c,G.strip(p,w),{color:'#dfe7f0',to:'#8496b0',lift:9,rough:.3,rim:1.6});brass(c,96,-110,17);const f=s=>mv(s,0,0,1,26);
  M.cut(c,f(G.rrect(-138,-64,276,112,52)),{color:'#f6f9fc',to:'#93a5bd',lift:12,rough:.4,rim:2.2});M.hole(c,f(G.rrect(-118,-20,236,74,34)),{color:'#fff6d2',to:'#ffcf6a',depth:9,rough:.2});M.hole(c,f(G.rrect(-100,-9,200,52,26)),{color:'#fffbe6',to:'#ffdf8e',depth:5,rough:.1});{const L=[];for(let i=0;i<19;i++)L.push(f([[[-96+i*10.6,-6],[-96+i*10.6,40]]])[0]);M.lines(c,L,{color:'#e09a34',w:1.6,a:.4,emboss:.5})}M.cut(c,f(G.rrect(-34,4,68,26,13)),{color:'#ffffff',to:'#fff0b8',lift:4,rough:0,rim:1.4});
  for(const v of[-1,1])M.cut(c,f(G.rrect(v*136-13,20,26,62,12)),{color:'#e8705c',to:'#9b3230',lift:8,rough:.3,rim:1.6})},{lift:26}));lamp.from(t4-.05,{x:'+=260',y:'-=160',rot:20},.75,'back').sway({rot:.8,period:4});S.sfx(t4+.34,'tick',.8);
 // bracket tray in front of us, cut off by the right edge
 const tray=free([-250,-150,200,90],c=>{M.cut(c,G.rrect(-226,-6,420,34,14),{color:'#dfe7f0',to:'#74869f',lift:10,rough:.3,rim:2.2,paint:q=>{q.globalAlpha=.7;q.fillStyle=lg(q,-226,0,194,30,STEEL);q.fillRect(-230,-10,430,50)}});M.cut(c,G.rrect(-206,-20,400,22,8),{color:'#bfe0ee',to:'#7fb0c8',lift:4,rough:.8,rim:1.4});
  M.cut(c,G.strip([[-190,-26],[-92,-34],[20,-30]],[9,12]),{color:'#eef3f8',to:'#7487a3',lift:6,rough:.1});M.cut(c,G.ellipse(-200,-36,24,24),{color:'#dfe7f0',to:'#7487a3',lift:7,rough:.1,rim:1.6});M.cut(c,G.ellipse(-200,-36,18,18),{color:'#ffffff',to:'#a8d4ec',lift:0,rough:0});M.cut(c,mv(svg(D.mini),-24,-58,.34,-74),{color:'#fffdf6',to:'#e2cfa4',lift:6,rough:.3});
  M.cut(c,svg('M52 -22 L62 -104 L146 -104 L156 -22Z'),{color:'#eaf5fb',to:'#a9cfe2',lift:9,rough:.4,rim:1.8,paint:q=>{M.lines(q,[0,1,2,3,4].map(i=>[[56,-34-i*14],[152,-34-i*14]]),{color:'#7fb0c8',w:1.6,a:.5})}});M.cut(c,G.ellipse(104,-104,44,9),{color:'#7fc4dc',to:'#3f8aa8',lift:2,rough:.1});},{x:958,y:1290,z:70,lift:24});tray.from(t4-.1,{x:'+=330'},.8,'back');
 // the fear unfolds behind the patient, then falls off the wall
 const f4=mkFear({x:218,y:1072,s:.86,z:-70});f4.breathe().show(r4-.16);f4.set(-1,{y:1660,s:.8}).to(r4-.12,{y:1072,s:.86},.6,'back');f4.unfold(r4+.02,.5);S.sfx(r4-.06,'whoosh',.9);f4.aR.set(-1,{sx:.4});
 f4.to(p4+.1,{s:.94,y:1060},.5,'soft');
 f4.to(e4-.12,{rot:-9,x:206},.2,'back').to(e4+.08,{y:1900,rot:-52,x:60},.62,'in');f4.exit(e4+.72,{a:0},.02);S.sfx(e4-.1,'tear',.8);S.sfx(e4+.1,'whoosh',.7);
 rs.to(r4+.16,{a:0},.08,'lin').to(e4-.1,{a:1},.05,'lin').to(e4+.12,{sx:.43,sy:.43,y:base-326*.43},.3,'back').to(e4+.42,{sx:.4,sy:.4,y:base-326*.4},.35,'io');
 A.add(wall,lit,glow,dark,rs,xs,pct,frame,pl,px,f4,seat,cone,lamp,tray);
 S.cam.to(t4+.2,{s:1.03,x:6,y:-6},1.2,'io').to(k4-.2,{s:1,x:0,y:0},1.2,'io');}
 // ================================================================ b5a  EXTREME CLOSE-UP. Down inside one socket: the root leaves, a clot forms, then breaks down to bare bone
 const VO=(poly,pts)=>pts.map((p,i)=>{let q=poly.slice();pts.forEach((o,j)=>{if(i===j||!q.length)return;const mx=(p[0]+o[0])/2,my=(p[1]+o[1])/2,nx=o[0]-p[0],ny=o[1]-p[1],f=([x,y])=>(x-mx)*nx+(y-my)*ny,r=[];for(let k=0;k<q.length;k++){const a=q[k],b=q[(k+1)%q.length],fa=f(a),fb=f(b);if(fa<=0)r.push(a);if(fa*fb<0){const u=fa/(fa-fb);r.push([lerp(a[0],b[0],u),lerp(a[1],b[1],u)])}}q=r});return q});
 const SOCK='M226 806 C236 900 262 1010 308 1120 C352 1226 424 1366 540 1386 C656 1366 728 1226 772 1120 C818 1010 844 900 854 806 C800 770 280 770 226 806Z';
 {const t5=B.b5.t0,o5=at('b5','own'),d5=at('b5','delayed'),k5=at('b5','risk'),y5=at('b5','dry'),z5=at('b5','socket'),u5=at('b5','uncommon');
 const A=S.group({order:12,x:540,y:1000});A.show(t5-.06).hide(u5+.42);const W=S.group({x:-540,y:-1000});A.add(W);
 const sk=svg(SOCK),face=[[[-120,560],[1200,560],[1200,1480],[-120,1480]],sk[0].slice().reverse()];
 // back wall of the socket: pale lamina dura, cribriform holes, nerve ends
 const back=free([190,740,890,1420],c=>{M.cut(c,G.offset(sk,8),{color:'#fbf0d6',to:'#d9b885',lift:0,rough:.6,rim:0,paint:q=>{const L=[];for(let k=1;k<9;k++){const g=G.offset(sk,-k*24);if(g[0]&&g[0].length>6)L.push(g[0])}M.lines(q,L,{color:'#a97c48',w:3,a:.3,emboss:.35});M.plies&&0}});
  const r=rng(31);for(let i=0;i<170;i++){const x=240+r()*600,y=800+r()*560,s=3+r()*9;if(!G.inside||1){const u=(y-800)/580,hw=305*Math.sqrt(Math.max(0,1-u*u*.98));if(Math.abs(x-540)>hw-20)continue}M.hole(c,G.ellipse(x,y,s*1.1,s),{color:'#8d4c34',to:'#4a1f1a',depth:3,rough:.3})}
  c.save();path(c,sk);c.clip();c.fillStyle=lg(c,0,790,0,1390,[[0,'rgba(60,16,12,.10)'],[.5,'rgba(60,16,12,.28)'],[1,'rgba(40,8,8,.72)']]);c.fillRect(180,740,720,700);c.fillStyle=lg(c,226,0,854,0,[[0,'rgba(40,10,8,.62)'],[.24,'rgba(40,10,8,0)'],[.76,'rgba(40,10,8,0)'],[1,'rgba(40,10,8,.5)']]);c.fillRect(180,740,720,700);c.restore()},{shadow:0,lift:0,z:-90,res:1});
 // the dark mouth above it
 const mouthBg=free([-110,540,1190,900],c=>{c.fillStyle='#1a0810';c.fillRect(-110,540,1300,360);for(const[k,col]of[[1,'#32101e'],[.8,'#4a1626'],[.6,'#64202f'],[.4,'#7e2b38']])M.hole(c,G.blob(540,640,620*k,240*k,{seed:5+k*9,amp:.05,lobes:6}),{color:col,to:mix(col,'#2a0a14',.4),depth:15,rough:1,lip:'rgba(255,170,160,.4)'});const L=[];for(let i=0;i<5;i++)L.push(G.smooth([[330+i*8,664+i*20],[440,644+i*22],[540,652+i*21],[650,642+i*22],[752-i*8,664+i*20]],false)[0]);M.lines(c,L,{color:'#d8717a',w:7,a:.34,emboss:.7})},{shadow:0,lift:0,z:-140,res:.8});
 // bone cut open round the socket: struts, marrow, the pale lining
 const bone=free([-110,700,1190,1470],c=>{const F=[[[-120,858],[60,836],[176,806],[226,806],...sk[0].filter(p=>p[1]>806&&p[0]<540).sort((a,b)=>a[1]-b[1]),...sk[0].filter(p=>p[1]>806&&p[0]>=540).sort((a,b)=>b[1]-a[1]),[854,806],[904,806],[1020,836],[1200,858],[1200,1480],[-120,1480]]];
  M.cut(c,F,{color:'#f3dfb6',to:'#c1935a',lift:0,rough:.5,rim:2.4});M.trabecle(c,F,{seed:9,pitch:82,open:.86,keep:p=>1});
  // lining and crest are solid
  const w=G.offset(sk,34)[0].filter(p=>p[1]>812),in2=sk[0].filter(p=>p[1]>800);const strip=[[...w.sort((a,b)=>Math.atan2(a[1]-800,a[0]-540)-Math.atan2(b[1]-800,b[0]-540)),...in2.sort((a,b)=>Math.atan2(b[1]-800,b[0]-540)-Math.atan2(a[1]-800,a[0]-540))]];M.cut(c,strip,{color:'#fff4d8',to:'#dfbd86',lift:7,rough:.5,rim:2.2,paint:q=>{const L=[];for(let k=1;k<5;k++){const g=G.offset(sk,k*7)[0];L.push(g)}M.lines(q,L,{color:'#a9773e',w:1.7,a:.4,emboss:.3})}});
  for(const v of[-1,1])M.cut(c,mv(G.strip([[-680,-140],[-480,-166],[-364,-196],[-314,-186]],[54,44]).map(p=>p.map(([x,y])=>[x*-v,y])),540,1000),{color:'#fff0cf',to:'#dbb67c',lift:8,rough:.7,rim:2})},{z:-30,lift:30,res:1});
 // gum on both sides: skin, red core, vessels
 const gumArt=v=>c=>{const s=svg('M-660 640 C-560 612 -420 636 -352 690 C-306 728 -296 782 -318 816 C-352 846 -430 830 -500 846 C-560 858 -620 872 -660 876Z').map(p=>p.map(([x,y])=>[x*v,y]));M.cut(c,s,{color:'#e58a92',to:'#a84258',lift:0,rough:.9,rim:2.6,paint:q=>{const r=rng(v>0?5:6),D2=[];for(let i=0;i<240;i++){const x=(-660+r()*350)*v,y=620+r()*240;D2.push([[x,y],[x+2,y+1]])}M.lines(q,D2,{color:'#8b2d44',w:4.2,a:.4,emboss:.5})}});
   const s2=svg('M-660 734 C-560 716 -440 728 -384 760 C-346 784 -340 806 -352 822 C-400 830 -460 830 -520 842 C-580 852 -630 864 -660 868Z').map(p=>p.map(([x,y])=>[x*v,y]));M.cut(c,s2,{color:'#b33a4c',to:'#7a1c30',lift:7,rough:.8,rim:1.6,paint:q=>{const L=[];for(let i=0;i<9;i++)L.push(G.smooth([[-660*v,752+i*12],[-560*v,740+i*11],[-460*v,752+i*9],[-356*v,790+i*4]],false)[0]);M.lines(q,L,{color:'#5a0f20',w:2.4,a:.5,emboss:.3})}});
   for(let i=0;i<3;i++)M.lines(c,[G.smooth([[-650*v,770+i*24],[-560*v,752+i*26],[-480*v,770+i*18],[-400*v,772+i*14]],false)[0]],{color:['#e8505a','#5b7fd0','#e8505a'][i],w:6-i,a:.9,emboss:.35,taper:true})};
 const gL=free([-680,600,-280,890],gumArt(1),{x:540,z:0,lift:26,res:1}),gR=free([280,600,680,890],gumArt(-1),{x:540,z:0,lift:26,res:1});
 // nerve ends in the lining wake up when the clot is gone
 const NE=[[262,900,-1],[290,1040,-1],[352,1192,-1],[818,900,1],[790,1040,1],[728,1192,1]];
 const nerves=S.dyn((c,t)=>{const k=clamp((t-z5-.1)/.3),L=(p,w,col,a)=>{c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';path2(c,p);c.stroke();c.globalAlpha=1};NE.forEach(([x,y,v],i)=>{const p=[];for(let j=0;j<=12;j++){const u=j/12;p.push([x+v*u*(150+i*8),y+Math.sin(u*6+i)*16+u*u*46])}L(p.map(([a,b])=>[a+3,b+5]),13,'rgba(30,8,8,.45)',1);L(p,11,'#b98a1e',1);L(p,7,'#ffd65c',1);const b=.5+.5*Math.sin(t*11-i*.7);if(k){L(p,11,'#ff3a2a',k*(.45+.5*b));for(let j=0;j<3;j++){const a=v*-1*(0)+(v<0?0:PI)+(j-1)*.6,q=[[x,y],[x+Math.cos(a)*(20+b*12),y+Math.sin(a)*(20+b*12)]];L(q,5,'#ff5a3a',k)}}else for(let j=0;j<3;j++){const a=(v<0?0:PI)+(j-1)*.6;L([[x,y],[x+Math.cos(a)*16,y+Math.sin(a)*16]],5,'#ffd65c',1)}})},{z:-20});
 // the clot: jelly chunks that fit together, tied by fibrin
 const r=rng(77),pts=[];for(let j=0;j<5;j++)for(let i=0;i<5;i++){const u=(j+.5)/5,x=540+(i-2)*118*(1-u*.42)+(r()-.5)*54,y=812+u*550+(r()-.5)*54;pts.push([x,y])}
 const domed=svg('M232 846 C270 798 380 782 470 806 C540 824 620 788 700 800 C770 806 820 824 848 846 C840 920 816 1012 772 1118 C728 1224 656 1362 540 1382 C424 1362 352 1224 308 1118 C264 1012 240 920 232 846Z')[0];
 const cells=VO(domed,pts).map((q,i)=>({q,c:pts[i],i})).filter(o=>o.q.length>2),clot=S.group({z:-10});
 // blood cells: painted once for the whole clot, then shared by every chunk
 let CT=null;const clotTex=()=>CT||(CT=bakeFree([200,760,880,1400],c=>{c.fillStyle=lg(c,300,780,520,1390,[[0,'#c0232f'],[.35,'#8e121e'],[1,'#33050d']]);c.fillRect(200,760,680,640);const q=rng(41),L=[];for(let k=0;k<980;k++){const y=790+q()*600,u=clamp((y-800)/580),hw=316*Math.sqrt(Math.max(0,1-u*u*.97));L.push({x:540+(q()*2-1)*hw,y,R:8+q()*q()*17,a:q()*PI,m:q(),e:.5+q()*.32})}L.sort((a,b)=>a.R-b.R);
  for(const e of L){const k=clamp((e.y-800)/600),R=e.R,r2=R*e.e,el=(dx,dy,f)=>{c.beginPath();c.ellipse(e.x+dx,e.y+dy,R*f,r2*f,e.a,0,TAU)};c.fillStyle='rgba(34,1,7,.5)';el(R*.16,R*.3,1.04);c.fill();const hi=mix('#ff6a66','#c42634',e.m*.55+k*.4),lo=mix('#9c1724','#4a0811',k);c.fillStyle=lg(c,e.x-R*.5,e.y-R*.8,e.x+R*.4,e.y+R*.8,[[0,hi],[1,lo]]);el(0,0,1);c.fill();c.lineWidth=Math.max(1.1,R*.1);c.strokeStyle=lg(c,e.x-R*.6,e.y-R*.8,e.x+R*.3,e.y+R*.5,[[0,`rgba(255,206,196,${.9-k*.45})`],[1,'rgba(255,190,180,0)']]);el(0,0,.95);c.stroke();c.fillStyle=lg(c,e.x-R*.3,e.y-R*.4,e.x+R*.3,e.y+R*.4,[[0,mix('#7e0f1b','#3a060d',k)],[1,mix('#d23a46','#7a1420',k)]]);el(0,R*.03,.46);c.fill()}
  c.fillStyle=lg(c,0,784,0,880,[[0,'rgba(255,190,180,.34)'],[1,'rgba(255,190,180,0)']]);c.fillRect(200,760,700,130);c.fillStyle=lg(c,226,0,854,0,[[0,'rgba(30,2,8,.5)'],[.2,'rgba(30,2,8,0)'],[.8,'rgba(30,2,8,0)'],[1,'rgba(30,2,8,.42)']]);c.fillRect(200,760,700,640)},{res:1.15,tex:.12,shadow:0}));
 for(const o of cells){const bx=G.bbox([o.q]),cx=o.c[0],cy=o.c[1],lc=G.offset([o.q.map(([x,y])=>[x-cx,y-cy])],.9),rr=rng(o.i+3),n=free([bx.x-cx-8,bx.y-cy-8,bx.x+bx.w-cx+8,bx.y+bx.h-cy+8],c=>{c.save();path(c,lc);c.clip();c.translate(-cx,-cy);const f=clotTex();c.drawImage(f.face,f.x,f.y,f.w,f.h);c.restore();path(c,lc);c.lineWidth=2.2;c.strokeStyle='rgba(255,170,160,.32)';c.stroke()},{x:cx,y:cy,lift:9,shadow:0,res:1});
   const d=y5-.06+(1-(cy-800)/580)*.26+rr()*.1;n.set(-1,{y:cy+640}).to(o5-.34+(1-(cy-800)/580)*.2,{y:cy},.46,'soft');n.to(k5+.05,{x:cx+(cx-540)*.05,y:cy+(cy-1100)*.02,rot:(rr()-.5)*7},.5,'io');n.to(d,{y:cy+520+rr()*160,x:cx+(cx-540)*.1,rot:(rr()-.5)*160,s:.5},.58,'in');n.exit(d+.42,{a:0},.16);clot.add(n)}
 S.sfx(o5-.3,'drop',.5);S.sfx(k5+.05,'snip',.5);S.sfx(y5,'tear',.9);
 const fr=rng(19),FB=[];{const hw=y=>{const u=clamp((y-800)/580);return 300*Math.sqrt(Math.max(0,1-u*u))},N=[];for(let j=0;j<8;j++)for(let i=0;i<7;i++){const y=826+j*62+(fr()-.5)*34,w=hw(y)-20,x=540+((i+(j%2?.5:0))/6.5*2-1)*w+(fr()-.5)*40;if(w>30&&Math.abs(x-540)<w)N.push([x,y])}const seen={};N.forEach((a,i)=>{N.map((q,k)=>[Math.hypot(q[0]-a[0],q[1]-a[1]),k]).sort((u,v)=>u[0]-v[0]).slice(1,5).forEach(([d,k],m)=>{const id=Math.min(i,k)+'-'+Math.max(i,k);if(seen[id]||d>190)return;seen[id]=1;const c=N[k],nx=-(c[1]-a[1])/d,ny=(c[0]-a[0])/d,h=(fr()-.5)*d*.55;FB.push({a,b:c,m:[(a[0]+c[0])/2+nx*h,(a[1]+c[1])/2+ny*h],k:fr(),w:m<1?6.4:m<3?4.2:2.8})})})}
 const fib=S.dyn((c,t)=>{const on=clamp((t-o5-.14)/.36);if(!on)return;c.lineCap='round';for(const f of FB){const sn=clamp((t-(y5-.34+(f.m[1]-820)/560*.2+f.k*.16))/.13),g=on*(1-sn);if(g<=.02||f.k>on+.15)continue;const p=(u,A,Q)=>[lerp(lerp(A[0],f.m[0],u),lerp(f.m[0],Q[0],u),u),lerp(lerp(A[1],f.m[1],u),lerp(f.m[1],Q[1],u),u)],d=(A,Q)=>{const L=[];for(let i=0;i<=8;i++)L.push(p(i/8*g,A,Q));return L};for(const[A,Q]of sn>0?[[f.a,f.b],[f.b,f.a]]:[[f.a,f.b]]){const L=d(A,Q).slice(0,sn>0?5:9);c.strokeStyle='rgba(50,4,8,.55)';c.lineWidth=f.w+2.4;path2(c,L.map(([x,y])=>[x+3,y+5]));c.stroke();c.strokeStyle='#d99a72';c.lineWidth=f.w;path2(c,L);c.stroke();c.strokeStyle='#ffe9c8';c.lineWidth=f.w*.45;path2(c,L.map(([x,y])=>[x-1,y-1.2]));c.stroke()}}},{z:0});
 // the root goes up and out of frame as the beat starts
 const root=free([-250,-820,250,60],c=>{const R=svg('M-262 -900 C-250 -640 -224 -420 -170 -240 C-120 -80 -60 34 0 46 C60 34 120 -80 170 -240 C224 -420 250 -640 262 -900Z');M.cut(c,R,{color:'#f0d9a8',to:'#c99c5c',lift:0,rough:.7,rim:2.4});for(let k=1;k<6;k++)M.cut(c,G.offset(R,-k*17),{color:mix('#f7e6bf','#dcb478',k/6),to:mix('#e2be84','#b98848',k/6),lift:5,rough:.6,rim:1.5});M.hole(c,svg('M-52 -900 C-50 -560 -34 -260 -6 -10 L6 -10 C34 -260 50 -560 52 -900Z'),{color:'#c22f3a',to:'#6a1020',depth:9,rough:.4});M.vessels(c,{seed:4,x:0,y:-880,a:90,len:760,w:8})},{x:540,y:1330,z:-6,lift:30,res:1});
 root.set(-1,{y:1330}).to(t5+.12,{y:1290,rot:2},.2,'sine').to(t5+.32,{y:360,rot:-3},.6,'in').hide(t5+.95);S.sfx(t5+.34,'whoosh',.7);
 // day card: pain comes on day two to three
 const cal=K.calendar(S,{x:880,y:800,s:.6,z:60,label:'1',sub:'Day'});cal.from(o5-.1,{y:'-=360',rot:-14},.5,'back').sway({rot:1.6,period:2.8});cal.page(d5-.02,'2','Day',.36);cal.page(k5+.3,'3','Day',.36);S.sfx(d5,'flip',.7);S.sfx(k5+.32,'flip',.7);
 const heat=S.glow({x:540,y:1080,r:520,color:'#ff3a2a',a:0}).to(z5+.05,{a:.5},.3,'out').to(z5+.4,{a:.22},.3,'io').to(z5+.7,{a:.5},.3,'io');
 W.add(mouthBg,back,nerves,clot,fib,root,bone,gL,gR,heat,cal);W.kids.splice(W.kids.indexOf(nerves),1);W.kids.splice(W.kids.indexOf(bone)+1,0,nerves);
 // two soft lips of gum close over the last picture and part again
 const lipArt=v=>c=>{const s=svg('M-700 540 L60 540 C100 640 40 760 72 880 C104 1010 30 1130 64 1260 C78 1340 50 1400 60 1480 L-700 1480Z').map(p=>p.map(([x,y])=>[x*v,y]));M.cut(c,s,{color:'#d9727e',to:'#7a2038',lift:0,rough:1.1,rim:3,paint:q=>{const r=rng(v>0?15:16),D2=[];for(let i=0;i<520;i++){const x=(-690+r()*740)*v,y=560+r()*900;D2.push([[x,y],[x+2,y+1.5]])}M.lines(q,D2,{color:'#7a1f36',w:5,a:.38,emboss:.5});const L=[];for(let k=1;k<5;k++)L.push(G.offset(s,-k*20)[0]);M.lines(q,L,{color:'#ffc1c4',w:2.6,a:.26});M.vessels(q,{seed:v>0?8:9,x:-600*v,y:900,a:v>0?0:180,len:560,w:9,color:'#8e1b30'})}})};
 const lips=S.group({order:13});lips.show(t5-.5).hide(u5+.4);const lL=free([-710,530,120,1490],lipArt(1),{x:-240,z:80,lift:40,res:.8,shade:.12}),lR=free([-120,530,710,1490],lipArt(-1),{x:1320,z:80,lift:40,res:.8,shade:.12});
 lL.set(-1,{x:-240}).to(t5-.46,{x:520},.4,'io').to(t5+.02,{x:-8},.62,'io').to(u5-.12,{x:-330},.4,'in');lR.set(-1,{x:1320}).to(t5-.46,{x:560},.4,'io').to(t5+.02,{x:1088},.62,'io').to(u5-.12,{x:1410},.4,'in');S.sfx(t5-.4,'slide',.8);lips.add(lL,lR);
 S.cam.to(t5+.1,{s:1.07,x:0,y:16},.05,'io').to(t5+.3,{s:1,x:0,y:0},1.1,'io').to(k5,{s:1.045,y:6},1.5,'io').to(u5-.1,{s:1,y:0},.6,'io');
 S.A5=A;S.A5w=W}
 // ================================================================ b5b  PULL BACK. A slab of bone with one hundred sockets: one dry for certain, four more may be (1% to 5%)
 {const u5=at('b5','uncommon'),g5=at('b5','routine'),c5=at('b5','cases'),n5=at('b5','pain'),v5=at('b5','severe'),t6=B.b6.t0,Q=60,X0=74,Y0=668,cell=i=>[X0+Q*(i%10)+Q/2,Y0+Q*(i/10|0)+Q/2],HOT=84,RING=[85,86,87,88],[hx,hy]=cell(HOT);
 const A=S.group({order:11});A.show(u5-.24).hide(t6+.3);
 // green surgical drape with folds
 const drape=free([-90,540,1170,1440],c=>{M.cut(c,G.rect(-90,540,1260,900),{color:'#58a08f',to:'#1d4a49',lift:0,rough:0,paint:q=>{const L=[],X=[];for(let i=0;i<150;i++)L.push([[-90,540+i*6],[1170,543+i*6]]);for(let i=0;i<210;i++)X.push([[-90+i*6,540],[-88+i*6,1440]]);M.lines(q,L,{color:'#0d3331',w:1.2,a:.2});M.lines(q,X,{color:'#d3f2e6',w:1,a:.1})}});
  const fold=(p,w,k)=>{M.cut(c,G.strip(p,[w,w*.5]),{color:mix('#6db5a3','#3a7d73',k),to:mix('#357a70','#184443',k),lift:9,rough:1,rim:1.2,sh:.4,a:.95});};fold([[720,560],[800,760],[900,920],[1180,1010]],70,.2);fold([[-90,1180],[60,1260],[200,1360],[260,1440]],64,.5);fold([[640,1440],[760,1330],[930,1280],[1180,1240]],80,.35);fold([[930,560],[980,680],[1060,760],[1180,800]],54,.45);
  c.fillStyle=rgd(c,440,900,120,820,[[0,'rgba(255,246,214,.20)'],[.55,'rgba(10,40,40,0)'],[1,'rgba(4,18,24,.55)']]);c.fillRect(-90,540,1260,900)},{shadow:0,lift:0,z:-160,res:1});
 const SH=svg('M-21 -6 C-21 -21 -8 -22 0 -14 C8 -22 21 -21 21 -6 C21 9 14 19 0 13 C-14 19 -21 9 -21 -6Z');
 const slab=free([30,624,722,1340],c=>{const w=Q*10+48,x=X0-24,y=Y0-24,e=G.rrect(x,y+30,w,w,30);M.cut(c,e,{color:'#c4955c',to:'#7c5228',lift:0,rough:1.4,rim:1.4});M.trabecle(c,G.rrect(x+4,y+w-14,w-8,40,12),{seed:4,pitch:26,open:.9});
  M.cut(c,G.rrect(x,y,w,w,30),{color:'#fdf0d2',to:'#dcb77e',lift:9,rough:1.4,rim:2.4,paint:q=>{const r=rng(6),L=[];for(let i=0;i<42;i++){const X=x+r()*w,Y=y+r()*w,k=6+r()*12;for(let m=1;m<4;m++)L.push(G.arc(X,Y,k*m/3,k*m/3.4,0,350,14))}M.lines(q,L,{color:'#a9773e',w:1.3,a:.28});const D2=[];for(let i=0;i<260;i++){const X=x+r()*w,Y=y+r()*w;D2.push([[X,Y],[X+4+r()*5,Y+r()*3]])}M.lines(q,D2,{color:'#8a5a2c',w:1.8,a:.35})}});
  for(let i=0;i<100;i++){const[X,Y]=cell(i),r=rng(i*7+3),a=(r()-.5)*24;M.hole(c,mv(SH,X,Y,1.12,a),{color:'#a5683a',to:'#6d3c1e',depth:8,rough:.4,lip:'rgba(255,246,220,.7)'});if(i!==HOT){M.cut(c,mv(SH,X,Y+1.5,.84,a),{color:mix('#c9626a','#a94552',r()),to:mix('#8a2f3e','#6a1f2e',r()),lift:3.4,rough:.5,rim:1.4});M.lines(c,[mv([[[-9,-7],[-3,-10],[3,-7]]],X,Y,.9,a)[0]],{color:'#ffc9c4',w:2.6,a:.6})}}},{lift:34,res:1.2,z:0});
 // the one that is dry
 const hot=S.group({x:hx,y:hy,z:4});hot.add(free([-30,-30,30,30],c=>{M.hole(c,mv(SH,0,0,1.18),{color:'#ff5238',to:'#e01f18',depth:5,rough:.3,lip:'rgba(255,190,150,.8)'});for(const[x,y]of[[-8,-4],[7,-6],[-3,6],[8,5]])M.hole(c,G.ellipse(x,y,2.6),{color:'#7a0a10',to:'#4a040a',depth:1.5,rough:0})},{shadow:0,lift:0,res:2}),S.paper(G.add(mv(SH,0,0,1.56),mv(SH,0,0,1.18)),{color:'#ff2f22',to:'#b20d16',lift:8,thick:2,plies:0,rough:.3,rim:1.6}));
 hot.set(-1,{s:1}).to(c5,{s:1.2},.2,'back').to(c5+.22,{s:1},.3,'io');
 const rings=RING.map((i,k)=>{const[X,Y]=cell(i);const n=S.paper(G.add(mv(SH,0,0,1.5),mv(SH,0,0,1.18)),{x:X,y:Y,px:0,py:0,color:'#ff2f22',to:'#b20d16',lift:8,thick:2,plies:0,rough:.3,rim:1.6,z:4});n.from(g5+.18+k*.08,{s:0},.3,'back');S.sfx(g5+.18+k*.08,'pop',.4);return n});
 const Z=S.group({}),z0=4.6;Z.add(slab,...rings,hot);Z.set(-1,{s:z0,x:hx*(1-z0),y:hy*(1-z0)}).to(u5-.12,{s:1,x:0,y:0},.62,'io');
 S.A5.to(u5-.12,{s:.042,x:hx,y:hy},.62,'io').to(u5+.4,{a:0},.08,'lin');S.sfx(u5-.1,'whoosh',.8);
 // the number
 const T=(t,x,y,z,o)=>S.text(t,{x,y,size:z,align:'left',weight:800,lift:12,thick:4,z:16,...o});
 const n1=T('1% to',724,712,116,{color:'#ffffff',to:'#ffd9cc'}).from(g5-.12,{x:'+=360'},.42,'back'),n2=T('5%',724,836,150,{color:'#ff7a5c',to:'#e0322c'}).from(g5+.1,{x:'+=360'},.42,'back');S.sfx(g5-.08,'thud',.5);
 const l1=T('of routine',728,936,47,{color:'#f2fbf6',lift:5,thick:2,weight:700}).from(c5-.1,{a:0,x:'+=30'},.3,'out'),l2=T('extractions',728,990,47,{color:'#f2fbf6',lift:5,thick:2,weight:700}).from(c5,{a:0,x:'+=30'},.3,'out');
 // irrigation syringe rests on the drape, cut off by the edge
 const sy=K.syringe(S,{x:724,y:1262,s:.86,rot:66,z:46,fluid:'blue'});sy.from(u5+.1,{x:'+=420',y:'+=120'},.7,'soft');
 // reported pain: a plain shadow with a red edge stands up out of the dry socket
 const k=.775,by=hy-44,sh=S.group({x:hx,y:by-326*k,s:1,z:24});sh.add(free([-250,-350,250,350],c=>{path(c,G.offset(toothSil,9));c.fillStyle=lg(c,-200,-300,120,330,[[0,'#ff7a4a'],[.5,'#ff3428'],[1,'#c0141c']]);c.fill();plainArt('ext')(c)},{lift:22,res:1.2,tex:.22,sx:k,sy:k}));
 const sg=S.group({x:0,y:by});sh.x0=0;sh.set(-1,{x:hx-117*k,y:-326*k});sg.add(sh);sg.show(n5-.22).set(-1,{sy:0}).to(n5-.2,{sy:.62},.4,'back').to(v5-.12,{sy:1},.4,'back');S.sfx(n5-.15,'slide',.6);S.sfx(v5-.05,'thud',.9);
 const red=S.glow({x:hx,y:hy-20,r:330,color:'#ff6a55',a:0,z:2,blend:'multiply'}).to(n5-.1,{a:.4},.4,'out').to(v5,{a:.8},.18,'out').to(v5+.25,{a:.55},.5,'io');
 Z.add(red);Z.kids=[slab,red,...rings,hot];A.add(drape,Z,n1,n2,l1,l2,sg,sy);
 S.cam.to(u5+.5,{s:1.02,x:8,y:0},1.6,'io').to(v5-.1,{s:1.03,x:-6,y:-8},.6,'io').to(t6-.2,{s:1,x:0,y:0},.5,'io');}
 // ================================================================ b6  LOW AND CLOSE. A phone swings through, the lantern goes back left, and the filled tooth's shadow climbs higher
 {const t6=B.b6.t0,ph=at('b6','phone'),ds=at('b6','disagrees'),nx=at('b6','next-day'),mo=at('b6','most'),cm=at('b6','common'),rc=at('b6','root'),fi=at('b6','filling'),t7=B.b7.t0;
 const A=S.group({order:14});A.show(t6-.44).hide(t7+.2);const TEAL=['#081824','#0f3040','#1c5560','#46867d','#b3b46c','#f2cb70','#fff1c2'];
 // painted cloth drops in on its batten
 const cloth=S.group({z:-240});const sc=screen(430,900,{z:0,pal:TEAL,seed:23,k:1.08});cloth.add(sc,free([-100,1318,1180,1372],c=>{M.cut(c,G.rrect(-96,1326,1272,34,14),{color:'#a8703a',to:'#5a3418',lift:0,rough:.5,rim:1.8,paint:q=>{const L=[];for(let i=0;i<6;i++)L.push([[-96,1330+i*5],[540,1332+i*5],[1176,1329+i*5]]);M.lines(q,L,{color:'#2e170a',w:1.4,a:.45})}})},{lift:14,res:1}));
 cloth.set(-1,{y:-880}).to(t6-.42,{y:0},.46,'in').to(t6+.05,{y:-20},.09,'out').to(t6+.14,{y:0},.14,'in');S.sfx(t6+.02,'thud',.8);S.sfx(t6-.4,'slide',.7);
 // jaw with one big opened tooth, front left
 const j=K.jaw(S,{x:262,y:1180,s:1.16,neighbours:false,seed:13,pulp:'pdl'}),T=j.parts.tooth;j.set(-1,{y:1960}).to(t6-.04,{y:1180},.62,'soft');
 T.add(access());const PU=svg(D.lowerMolarPulp),gp=S.paper(PU,{color:'#ffb05a',to:'#d9601a',lift:4,thick:0,plies:0,rough:.2,rim:1.6,dir:'down',paint:c=>{const L=[];for(let i=0;i<5;i++)L.push(G.offset(PU,-3-i*6)[0]);M.lines(c,L.filter(p=>p&&p.length>3),{color:'#8a3208',w:1.8,a:.35,emboss:.4});c.fillStyle=lg(c,-60,0,60,0,[[0,'rgba(255,240,200,.35)'],[.5,'rgba(255,240,200,0)']]);c.fillRect(-150,-180,300,540)}}).set(-1,{wipe:0}).to(rc-.05,{wipe:1},fi-rc+.32,'io');
 const cap=S.paper(svg('M-67 -278 C-40 -264 40 -264 63 -280 C65 -230 71 -190 83 -143 C40 -130 -40 -130 -85 -143 C-73 -190 -69 -230 -67 -278Z'),{color:'#fdfbf5',to:'#b9c9da',lift:5,thick:0,plies:0,rough:.4,rim:1.6,paint:c=>{M.cut(c,svg('M-68 -279 C-40 -264 40 -264 64 -281 C65 -250 68 -226 72 -204 C40 -194 -40 -194 -74 -204 C-70 -228 -69 -250 -68 -279Z'),{color:'#ffffff',to:'#dfe7ee',lift:4,rough:.4,rim:1.4});M.lines(c,[[[-70,-176],[70,-176]],[[-74,-160],[76,-160]]],{color:'#7c93b4',w:2,a:.45})}}).from(fi-.02,{y:'-=300',a:0},.3,'in');S.sfx(fi+.25,'tap',.6);S.sfx(rc,'slide',.5);T.add(gp,cap);
 // the two shadows on the cloth
 const gY=1142,rs=mkPlain('rct',{x:566,y:gY,z:-190}),xs=mkPlain('ext',{x:884,y:gY,z:-190});
 for(const[n,s,t]of[[rs,.38,t6+.2],[xs,.64,t6+.3]])n.set(-1,{sx:s,sy:0,s:1,y:gY}).to(t,{sy:s,y:gY-326*s},.5,'back');
 xs.to(ds+.12,{sx:.42,sy:.42,y:gY-326*.42},.7,'io');rs.to(mo-.1,{sx:.46,sy:.46,y:gY-326*.46},.3,'back').to(cm-.02,{sx:.54,sy:.54,y:gY-326*.54},.36,'back').to(fi-.05,{sx:.63,sy:.63,y:gY-326*.63},.5,'back');S.sfx(mo-.05,'whoosh',.6);S.sfx(cm,'thud',.7);
 // light pool walks with the lantern
 const lan=lantern({x:1050,y:560,s:.84,z:14});go(lan,ds-.08,96,1.05,-11);S.sfx(ds-.05,'whoosh',.7);lan.from(t6+.05,{y:'-=300'},.5,'back');
 const pool=S.dyn((c,t)=>{const x=lan.get('x',t);c.globalCompositeOperation='screen';c.fillStyle=rgd(c,x,880,40,520,[[0,'rgba(255,206,120,.55)'],[.5,'rgba(255,180,90,.2)'],[1,'rgba(255,160,70,0)']]);c.fillRect(-100,560,1280,860)},{z:-200}).from(t6+.1,{a:0},.4,'out');
 const pL=plate('Root canal filling',{x:276,y:1280,size:36,z:22}).from(rc-.12,{s:.3,a:0},.36,'back'),pX=plate('Extraction',{x:884,y:1280,size:36,z:22,metal:'steel'}).from(t6+.5,{s:.3,a:0},.36,'back');
 const nd=sign('Next day',{x:868,y:560,z:24});nd.set(-1,{y:320}).show(nx-.2).to(nx-.16,{y:602},.6,'back').sway({rot:1.4,period:2.7});S.sfx(nx-.1,'drop',.6);
 // the handset on its coiled cord
 const hs=S.group({x:540,y:470,z:78,px:0,py:0});const cord=S.dyn((c,t)=>{const N=26,R=19;for(const back of[1,0]){for(let i=0;i<N;i++){const y0=-60+i*17.2,k=.5+.5*Math.sin(i*.3);c.lineWidth=11;c.lineCap='round';if(back){c.strokeStyle='#4a0a14';c.beginPath();c.moveTo(-R,y0+9);c.quadraticCurveTo(0,y0-8,R,y0+8);c.stroke()}else{c.strokeStyle='rgba(20,4,10,.45)';c.beginPath();c.moveTo(R+3,y0+12);c.quadraticCurveTo(3,y0+36,-R+3,y0+30);c.stroke();c.strokeStyle='#a81c2c';c.beginPath();c.moveTo(R,y0+8);c.quadraticCurveTo(0,y0+31,-R,y0+26);c.stroke();c.strokeStyle='#ff8a80';c.lineWidth=2.6;c.beginPath();c.moveTo(R-4,y0+8);c.quadraticCurveTo(0,y0+27,-R+3,y0+23);c.stroke()}}}},{});
 const HS='M-210 -34 C-214 -70 -190 -88 -150 -88 L-112 -88 C-92 -88 -86 -74 -80 -62 C-40 -82 40 -82 80 -62 C86 -74 92 -88 112 -88 L150 -88 C190 -88 214 -70 210 -34 L204 14 C202 34 190 40 170 40 L112 40 C92 40 88 24 82 6 C50 -12 -50 -12 -82 6 C-88 24 -92 40 -112 40 L-170 40 C-190 40 -202 34 -204 14Z';
 const phone=S.group({x:0,y:392,rot:82});phone.add(free([-230,-110,230,74],c=>{for(const v of[-1,1]){M.cut(c,G.rrect(v*142-58,26,116,38,14),{color:'#2b1016',to:'#12060a',lift:6,rough:.2,rim:1.6});for(let j=0;j<2;j++)for(let i=0;i<8;i++)M.hole(c,G.ellipse(v*142-44+i*12.6,46+j*9,3),{color:'#ffb0a0',to:'#6a1a20',depth:1.5,rough:0})}
  const s=svg(HS);M.cut(c,s,{color:'#e8404a',to:'#7c0f20',lift:14,rough:.4,rim:2.6,paint:q=>M.foil(q,-210,-90,420,130,{a:.4})});M.cut(c,G.offset(s,-13),{color:'#d5303c',to:'#8e1626',lift:4,rough:.3,rim:1.6});M.lines(c,[[[-60,-56],[0,-64],[60,-56]]],{color:'#ffc2b8',w:5,a:.8});for(const v of[-1,1]){M.cut(c,G.ellipse(v*146,-34,30),{color:'#f0555c',to:'#a01a2a',lift:5,rough:.2,rim:1.6});M.lines(c,[G.arc(v*146,-34,20,20,200,300,8)],{color:'#ffd0c8',w:4,a:.7})}},{lift:30,res:1.2}));
 hs.add(cord,phone);hs.show(ph-.42).hide(ds+.9);hs.set(-1,{x:-120,rot:38}).to(ph-.4,{x:560,rot:-6},.62,'soft').to(ph+.22,{rot:4},.26,'sine').to(ph+.48,{rot:-3},.26,'sine').to(ds-.12,{x:1330,rot:-34},.7,'in');phone.sway({rot:3,period:.16}).to(ph+.1,{rot:86},.1,'sine');S.sfx(ph-.35,'whoosh',.8);S.sfx(ph+.05,'tick',.9);S.sfx(ph+.2,'tick',.9);S.sfx(ph+.35,'tick',.9);
 const ring=S.dyn((c,t)=>{const k=t-(ph-.02);if(k<0||k>.95)return;for(let i=0;i<3;i++){const u=(k*2.4+i/3)%1;const al=clamp((1-u)*2.4)*clamp((.95-k)*5)*clamp(k*8);for(const v of[-1,1])for(const[o,col,w]of[[4,'rgba(8,20,34,.5)',15],[0,'#ffcf5e',13],[-2,'#fff3c4',4]]){c.globalAlpha=al;c.strokeStyle=col;c.lineCap='round';c.lineWidth=w*(1-u*.55);c.beginPath();c.arc(566+v*40+o*.6,866+o,100+u*120,v>0?-.42:PI-.42,v>0?.42:PI+.42);c.stroke()}}},{z:70});
 A.add(cloth,pool,rs,xs,j,pL,pX,lan,nd,ring,hs);
 S.cam.to(t6+.2,{s:1.03,x:-6,y:4},1.4,'io').to(rc-.1,{s:1.03,x:-14,y:6},1,'io').to(t7-.25,{s:1,x:0,y:0},.4,'io');}
 // ================================================================ iris: eight blades that shut on one picture and open on the next
 const iris=(tc,to,cx,cy,o={})=>{const g=S.group({order:o.order||18,x:cx,y:cy});g.show(tc-.02).hide(to+.6);const FULL=[[[-790,-790],[790,-790],[790,-18],[300,-3],[0,0],[-300,-3],[-790,-18]]],WED=[[[-790,-790],[0,0],[-300,-3],[-790,-18]]];
  const art=s=>c=>{M.cut(c,s,{color:'#27407e',to:'#0a1230',lift:0,rough:.3,rim:2.4,paint:q2=>{const L=[];for(let k=1;k<16;k++)L.push([[-790,-26-k*46],[0,-8-k*46],[790,-26-k*46]]);M.lines(q2,L,{color:'#060b1f',w:2,a:.35,emboss:.25});const D3=[];for(let k=0;k<13;k++)D3.push(G.ellipse(-740+k*62,-58,9)[0],G.ellipse(-740+k*62,-58,3.5)[0]);M.lines(q2,D3,{color:'#f0c25c',w:2.6,a:.5})}});M.lines(c,[s===WED?[[-790,-30],[-300,-15],[-14,-12]]:[[-790,-30],[-300,-15],[0,-12],[300,-15],[790,-30]]],{color:'#f0c25c',w:5,a:.95,emboss:.4})};
  // three wedges on top close the ring of overlaps, so the shut iris shows all eight edges
  let first,fw;for(const[i,w]of[[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,0],[0,1],[1,1],[2,1]]){const q=S.group({rot:i*45}),b=free([-800,-800,800,12],art(w?WED:FULL),{res:.62,lift:w?8:16});if(w){if(fw)same(b,fw);else fw=b}else if(first)same(b,first);else first=b;
   b.set(-9,{y:-790}).to(tc,{y:4},.36,'io').to(to,{y:-790},.52,'io');q.add(b);q.set(-9,{rot:i*45-34}).to(tc,{rot:i*45},.36,'io').to(to,{rot:i*45+30},.52,'io');g.add(q)}
  g.add(S.paper(G.ellipse(0,0,15),{color:'#ffe19a',to:'#a56c1c',lift:7,thick:2,plies:0,rough:0,rim:1.6}).set(-9,{s:0}).to(tc+.28,{s:1},.1,'out').to(to-.02,{s:0},.1,'in'));S.sfx(tc+.02,'slide',.7);S.sfx(to,'slide',.6);return g};
 // ================================================================ b7a  NIGHT. Two empty stands and one coin: the flip that nobody has made
 {const t7=B.b7.t0,ra=at('b7','randomized'),tr=at('b7','trial'),tu=at('b7','turned'),an=at('b7','and');
 const A=S.group({order:15});A.show(t7-.44).hide(an+.02);const NIGHT=['#060b1f','#0e1a44','#182c66','#28468a','#4a72b4','#9dbbe0','#fff1c8'];
 const bg=screen(540,880,{z:-240,pal:NIGHT,seed:31,k:1.06});A.add(bg);A.set(-1,{y:-900}).to(t7-.42,{y:0},.46,'out');S.sfx(t7-.4,'whoosh',.6);
 const beam=S.dyn((c,t)=>{const off=Math.max(clamp((t-tu-.32)/.12),1-clamp((t-t7-.04)/.24));if(off>=1)return;c.globalCompositeOperation='screen';for(const[x,a]of[[150,1],[930,1]]){c.globalAlpha=(1-off)*.95;c.fillStyle=lg(c,0,560,0,1130,[[0,'rgba(255,232,170,.06)'],[1,'rgba(255,222,140,.42)']]);path(c,[[[x-40,540],[x+40,540],[x+150,1128],[x-150,1128]]]);c.fill();c.fillStyle=rgd(c,x,1124,4,170,[[0,'rgba(255,240,190,.7)'],[1,'rgba(255,220,140,0)']]);c.save();c.translate(0,1124*.8);c.scale(1,.2);c.fillRect(x-190,960,380,340);c.restore()}},{z:-120});
 // two arms of a trial that is still empty
 const stand=(x,label,metal)=>{const g=S.group({x,y:1124,z:-30});g.add(free([-190,-40,190,330],c=>{const v={color:'#22386f',to:'#0a1330'};M.cut(c,svg('M-128 24 L128 24 L146 320 L-146 320Z'),{...v,lift:0,rough:.5,rim:2,paint:q=>{const L=[];for(let i=-6;i<=6;i++)L.push([[i*19,30],[i*22,320]]);M.lines(q,L,{color:'#050a1c',w:6,a:.45,emboss:.5})}});M.cut(c,G.rrect(-158,-8,316,38,10),{color:'#35559c',to:'#13204c',lift:12,rough:.4,rim:2.4});M.cut(c,G.ellipse(0,-8,146,20),{color:'#4a6fbb',to:'#1b2f66',lift:5,rough:.3,rim:2});M.lines(c,[G.arc(0,-8,122,15,0,360,48)],{color:'#f0c25c',w:3.4,a:.9});M.cut(c,G.rrect(-150,26,300,9,4),{color:'#f0c25c',to:'#a86f1d',lift:4,rough:.1})},{lift:22}),plate(label,{x:0,y:104,size:36,metal,z:4}));return g};
 const s1=stand(150,'Root canal'),s2=stand(930,'Extraction','steel');s1.from(t7-.05,{y:'+=420'},.55,'back');s2.from(t7+.05,{y:'+=420'},.55,'back');
 // the coin: struck in relief, reeded edge
 const R=252,face=k=>bakeFree([-R-4,-R-4,R+4,R+4],c=>{M.cut(c,G.ellipse(0,0,R),{color:'#ffd66e',to:'#a5691a',lift:0,rough:.2,rim:3,paint:q=>M.foil(q,-R,-R,R*2,R*2,{a:.75})});M.hole(c,G.ellipse(0,0,R-26),{color:'#f3c050',to:'#b87a24',depth:10,rough:.2,paint:q=>{const L=[];for(let i=0;i<72;i++){const a=i*TAU/72;L.push([[Math.cos(a)*60,Math.sin(a)*60],[Math.cos(a)*(R-60),Math.sin(a)*(R-60)]])}M.lines(q,L,{color:'#8d5310',w:2,a:.28,emboss:.4});M.foil(q,-R,-R,R*2,R*2,{a:.4})}});
   for(let i=0;i<56;i++){const a=i*TAU/56;M.cut(c,G.ellipse(Math.cos(a)*(R-42),Math.sin(a)*(R-42),5.4),{color:'#fff0bd',to:'#b67a22',lift:2.6,rough:0})}
   const gd={color:'#ffe08a',to:'#b97a20',lift:13,rough:.4,rim:2.6};for(const v of[-1,1])for(let i=0;i<7;i++){const a=(100+i*13)*rad,x=Math.cos(a)*-v*176,y=Math.sin(a)*176-2;M.cut(c,mv(svg('M0 -24 C12 -12 12 12 0 24 C-12 12 -12 -12 0 -24Z'),x,y,.92,v*(64-i*13)),{...gd,lift:5})}
   if(k===0){c.save();c.translate(-8,12);M.cut(c,mv(toothSil,0,20,.46),{...gd,paint:q=>{M.lines(q,[mv(G.offset(toothSil,-20),0,20,.46)[0]],{color:'#8d5310',w:3,a:.5,emboss:.5});M.foil(q,-120,-140,240,320,{a:.4})}});c.translate(30,-24);c.rotate(8*rad);c.scale(.56,.56);fileArt([[20,250],[16,130],[4,10],[-4,-150]],{w:[7,20]})(c);c.restore()}
   else{c.save();c.translate(0,26);c.scale(.44,.44);const H=v=>q=>q.map(([x,y])=>[x*v,y]);M.cut(c,mv(toothSil,0,30,.92),{...gd,paint:q=>M.foil(q,-220,-300,440,640,{a:.4})});for(const v of[-1,1]){M.cut(c,G.strip(H(v)([[-20,-340],[50,-420],[96,-520]]),54),{color:'#dfe7f0',to:'#6d809b',lift:20,rough:.2,rim:4});M.cut(c,G.strip(H(v)([[14,-340],[130,-312],[214,-220],[204,-110],[160,-40]]),u=>lerp(64,26,u)),{color:'#dfe7f0',to:'#6d809b',lift:20,rough:.2,rim:4})}M.cut(c,G.ellipse(0,-340,52),{color:'#fff0bd',to:'#a5691a',lift:16,rough:0,rim:4});c.restore()}},{res:1.1,tex:.2,shadow:0});
 const F=[null,null],cn=S.group({ang:0});cn.k.ang=undefined;
 const spin=t=>{const u=Math.max(0,t-(t7-.2));return 15.5*u-2.6*u*u*(u<2.6?1:0)+(u>=2.6?-17.6:0)};
 const cy=t=>{const a=clamp((t-(t7-.12))/.62),d=clamp((t-tu+.06)/.42);return lerp(1720,886,E.out(a))+Math.sin(t*2.4)*7*(1-d)+(d>0?-46*Math.sin(Math.min(1,d*3)*PI)+d*d*1100:0)};
 const coin=S.dyn((c,t)=>{const th=spin(t),co=Math.cos(th),si=Math.sin(th),y=cy(t),rx=Math.max(.012,Math.abs(co))*R,off=26*Math.abs(si),dir=co*si>0?1:-1;if(y>1760)return;for(let i=0;i<2;i++)F[i]=F[i]||face(i);c.translate(540,y);
   c.save();c.globalAlpha*=.4;c.fillStyle='#02061a';c.filter='blur(18px)';c.beginPath();c.ellipse(20,34,rx+off,R,0,0,7);c.fill();c.restore();
   const a=-off*dir,b=off*dir,x0=Math.min(a,b),x1=Math.max(a,b);c.beginPath();c.ellipse(x0,0,rx,R,0,PI/2,PI*1.5);c.lineTo(x1,-R);c.ellipse(x1,0,rx,R,0,-PI/2,PI/2);c.closePath();c.fillStyle=lg(c,0,-R,0,R,[[0,'#fff0b0'],[.3,'#d89a30'],[.6,'#8d5310'],[1,'#5a3208']]);c.fill();c.save();c.clip();c.strokeStyle='rgba(70,36,4,.7)';c.lineWidth=2.4;for(let i=0;i<120;i++){const p=i*TAU/120,X=Math.cos(p)*rx,Y=Math.sin(p)*R;c.beginPath();c.moveTo(X+x0,Y);c.lineTo(X+x1,Y);c.stroke()}c.restore();
   const f=F[co>=0?0:1];c.save();c.translate(b,0);c.scale(rx/R,1);c.drawImage(f.face,f.x,f.y,f.w,f.h);c.beginPath();c.ellipse(0,0,R,R,0,0,7);c.clip();const gl=Math.pow(Math.abs(co),10);c.globalAlpha=.55*(1-Math.abs(co));c.fillStyle='#3a1c04';c.fillRect(-R,-R,R*2,R*2);c.globalAlpha=1;c.globalCompositeOperation='screen';c.fillStyle=lg(c,-R,-R,R,R,[[0,'rgba(255,250,220,0)'],[.5-.18,'rgba(255,250,220,0)'],[.5,`rgba(255,250,220,${.5*gl})`],[.5+.18,'rgba(255,250,220,0)'],[1,'rgba(255,250,220,0)']]);c.fillRect(-R,-R,R*2,R*2);c.restore()},{z:20});
 for(let i=0;i<7;i++)S.sfx(t7+.05+i*.24,'tick',.35);S.sfx(tu+.24,'drop',1);
 // stage lip with a brass slot: the coin goes through it and never lands
 const slotB=free([200,1262,880,1360],c=>{M.cut(c,G.ellipse(540,1306,320,34),{color:'#f0c25c',to:'#8d5a16',lift:8,rough:.2,rim:2});M.hole(c,G.ellipse(540,1306,300,25),{color:'#02040e',to:'#0b1230',depth:9,rough:.1})},{z:6,lift:8,res:1});
 const lip=free([-90,1300,1170,1450],c=>{M.cut(c,[[[-90,1306],[232,1306],...Array.from({length:21},(_,i)=>[232+i*30.8,1306+Math.sin(i/20*PI)*27]),[848,1306],[1170,1306],[1170,1450],[-90,1450]]],{color:'#1b2f66',to:'#080f28',lift:0,rough:.3,rim:2.6,paint:q=>{const L=[];for(let i=-14;i<=14;i++)L.push([[540+i*62,1300],[540+i*98,1450]]);M.lines(q,L,{color:'#050a1c',w:4,a:.6,emboss:.3})}})},{z:30,lift:20,res:1});
 slotB.from(t7,{y:'+=200'},.5,'out');lip.from(t7,{y:'+=200'},.5,'out');
 A.add(beam,s1,s2,slotB,coin,lip);
 S.cam.to(tu,{s:1.05,y:20},.5,'io').to(an-.05,{s:1,y:0},.3,'io');
 iris(an-.36,an+.06,540,1000)}
 // ================================================================ b7b and b8  THE UNVEILING. Two teeth that were never the same; then one tooth, the paper fear behind it, and four better reasons
 {const an=at('b7','and'),pu=at('b7','pulled'),di=at('b7','differ'),sa=at('b7','saved'),be=at('b7','begin'),t8=B.b8.t0,fe=at('b8','fear'),pa=at('b8','pain'),po=at('b8','poor'),re=at('b8','reason'),pl=at('b8','pull'),de=at('b8','decide');
 const A=S.group({order:15});A.show(an-.02);const NIGHT=['#060b1f','#0e1a44','#182c66','#28468a','#4a72b4','#9dbbe0','#fff1c8'];
 const bg=screen(540,820,{z:-240,pal:NIGHT,seed:41,k:.98});bg.hide(t8+.6);
 const SC=1.15,X0=262,Y0=1022,GAP=(818-262)/SC,jw=S.group({x:X0,y:Y0,s:SC}),j=K.jaw(S,{x:0,y:0,s:1,gap:GAP,seed:21}),T=j.parts.tooth,Q=j.parts.teeth[2];jw.add(j);j.parts.teeth[0].hide(-1);
 // the saved one: sound walls, one small caries lesion
 T.add(free([-120,-300,20,-190],c=>{M.hole(c,svg('M-88 -291 C-74 -279 -52 -279 -36 -289 C-40 -262 -44 -238 -62 -226 C-82 -238 -86 -264 -88 -291Z'),{color:'#d9a25c',to:'#a5642c',depth:4,rough:.6});M.hole(c,svg('M-78 -289 C-68 -279 -56 -279 -46 -288 C-48 -266 -52 -250 -62 -240 C-74 -250 -76 -268 -78 -289Z'),{color:'#6a3416',to:'#2a1208',depth:7,rough:.6})},{shadow:0,lift:0}));
 // the pulled one: crown gone to the gum, caries into the chamber, a crack down the root
 const C=-64;for(const n of Object.values(Q.parts||{}))for(const k of[].concat(n))if(k&&k.bake&&k.set){const m=k.bake();k.o.dir='up';k.set(-9,{wipe:clamp((m.y+m.h-C)/m.h)})}
 const xAt=(y,v)=>{const p=toothSil[0];let r=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1]){const x=lerp(a[0],b[0],(y-a[1])/(b[1]-a[1]));if(x*v>r*v)r=x}}return r},xl=xAt(C,-1),xr=xAt(C,1);
 Q.add(free([-230,-250,230,30],c=>{const w=[[[xl-1,30],[xl-1,C],[xl-6,-128],[xl-1,-176],[xl+9,-214],[xl+18,-186],[xl+30,-198],[xl+42,-146],[xl+62,-118],[-58,-104],[-36,-92],[-10,-98],[16,-84],[46,-92],[70,-80],[94,-100],[108,-96],[118,-124],[xr-12,-136],[xr+1,-104],[xr+1,30]]];
   M.cut(c,w,{color:'#edd2a0',to:'#c79a5c',lift:7,rough:1.6,rim:2,paint:q=>{const L=[];for(let k=0;k<9;k++){const p=[];for(let i=0;i<=20;i++)p.push([lerp(xl,xr,i/20),-24-k*15-Math.sin(i/20*PI)*(8+k*2)]);L.push(p)}M.lines(q,L,{color:'#8d5a24',w:1.7,a:.42,emboss:.4})}});
   M.cut(c,[[[xl-2,30],[xl-2,C],[xl-7,-128],[xl-2,-177],[xl+9,-217],[xl+16,-188],[xl+17,-140],[xl+15,-90],[xl+10,-52]]],{color:'#fffdf6',to:'#e2d5b6',lift:5,rough:1,rim:1.8});M.cut(c,[[[xr-11,-52],[xr-14,-124],[xr-7,-139],[xr+2,-104],[xr+2,30]]],{color:'#fffdf6',to:'#e2d5b6',lift:5,rough:1,rim:1.8});
   M.hole(c,G.blob(14,-74,104,40,{seed:9,amp:.14,lobes:7}),{color:'#8a5026',to:'#4a240e',depth:9,rough:1.4});M.hole(c,G.blob(10,-66,70,27,{seed:12,amp:.16,lobes:6}),{color:'#42200e',to:'#1a0a05',depth:9,rough:1.2});M.hole(c,G.blob(4,-60,30,11,{seed:15,amp:.2,lobes:5}),{color:'#d8323c',to:'#7a1020',depth:4,rough:.8});const r=rng(8);for(let i=0;i<30;i++){const a=r()*TAU,k=.62+r()*.34;M.cut(c,G.blob(14+Math.cos(a)*100*k,-74+Math.sin(a)*37*k,4+r()*7,3+r()*4,{seed:i,amp:.2,lobes:5}),{color:'#a5662e',to:'#5a3216',lift:2.4,rough:.3})}
   // melts into the root below
   c.globalCompositeOperation='destination-out';c.fillStyle=lg(c,0,-46,0,-14,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,1)']]);c.fillRect(-240,-46,480,90);c.globalCompositeOperation='source-over'},{lift:0,shadow:0}));
 const crack=free([-10,-70,140,320],c=>{const p=[[40,-62],[60,-22],[52,8],[78,44],[70,82],[98,122],[90,160],[112,204],[106,246],[118,290]];M.lines(c,[p.map(([x,y])=>[x+4,y+4])],{color:'#ffe9c0',w:7,a:.7,taper:true});M.lines(c,[p],{color:'#1a0804',w:11,taper:true});M.lines(c,[[[78,44],[100,58],[108,78]],[[98,122],[78,140],[74,158]]],{color:'#1a0804',w:6,taper:true})},{shadow:0,lift:0,dir:'down'});crack.set(-1,{wipe:0}).to(di-.12,{wipe:1},.5,'io');Q.add(crack);S.sfx(di-.08,'snip',.8);S.sfx(di+.12,'tear',.5);
 // velvet covers
 const cover=sd=>free([-270,-350,270,60],c=>{const e=[];for(let i=0;i<=16;i++){const u=i/16;e.push([lerp(246,-246,u),-6+Math.sin(u*PI*5)*15+Math.abs(u-.5)*-30])}const s=[[[-246,-20],[-226,-150],[-214,-250],[-168,-318],[-96,-336],[-30,-318],[30,-320],[96,-338],[170,-318],[214,-250],[228,-150],[246,-20],...e]];
   M.cut(c,s,{color:'#a5313f',to:'#4a1020',lift:0,rough:1,rim:2.6,paint:q=>{for(let i=0;i<9;i++){const x=-216+i*54,l=[[x*.55,-330],[x*.86,-190],[x+Math.sin(i*2+sd)*8,20]];M.lines(q,G.smooth(l,false),{color:'#2a0812',w:17,a:.4});M.lines(q,G.smooth(l.map(([a,b])=>[a-15,b]),false),{color:'#e0606a',w:9,a:.4})}const D2=[];for(let j=0;j<7;j++)for(let i=0;i<10;i++)D2.push(G.ellipse(-220+i*48+(j%2?24:0),-300+j*46,4)[0]);M.lines(q,D2,{color:'#f0c25c',w:2.4,a:.6})}});
   const F2=[];for(let i=1;i<e.length*3;i++){const u=i/(e.length*3),k=u*(e.length-1),a=e[Math.floor(k)],b=e[Math.min(e.length-1,Math.floor(k)+1)],f=k%1;F2.push([[lerp(a[0],b[0],f),lerp(a[1],b[1],f)-4],[lerp(a[0],b[0],f),lerp(a[1],b[1],f)+22]])}M.lines(c,F2,{color:'#6b3a10',w:7});M.lines(c,F2,{color:'#f0c25c',w:4});M.lines(c,[e.map(([x,y])=>[x,y-6])],{color:'#ffe19a',w:7,emboss:.4})},{lift:26,py:-330});
 const cvR=cover(2),cvL=cover(5);Q.add(cvR);T.add(cvL);
 cvR.to(pu-.12,{sy:.86,y:14},.1,'out').to(pu-.02,{y:-760,sy:1.1,rot:12},.46,'in').hide(pu+.5);cvL.to(sa-.12,{sy:.86,y:14},.1,'out').to(sa-.02,{y:-760,sy:1.1,rot:-12},.46,'in').hide(sa+.5);S.sfx(pu,'whoosh',.9);S.sfx(sa,'whoosh',.9);
 const pP=plate('Pulled',{x:818,y:1262,size:46,metal:'steel',z:16}),pS=plate('Saved',{x:262,y:1262,size:46,z:16});for(const[p,t]of[[pP,pu],[pS,sa]]){p.to(t+.2,{s:1.12},.12,'out').to(t+.32,{s:1},.25,'back')}
 Q.to(be-.08,{rot:-2.4},.12,'sine').to(be+.06,{rot:1.6},.16,'sine').to(be+.24,{rot:0},.2,'sine');T.to(be-.02,{s:1.035},.16,'out').to(be+.16,{s:1},.24,'io');
 // ---------------- b8a: the light comes up behind one tooth, and so does the fear: it leans in over the shoulder of the forceps
 const sun=screen(560,860,{z:-230,seed:2,k:1.02});sun.show(t8-.36);sun.set(-1,{y:920}).to(t8-.34,{y:0},.56,'io');S.sfx(t8-.3,'whoosh',.7);
 const s8=.9,X8=540,Y8=1146;jw.to(t8-.34,{x:X8,y:Y8,s:s8},.7,'io');for(const n of[Q,j.parts.sockets[2]])n.to(t8-.34,{x:'+=420'},.6,'in').hide(t8+.4);for(const p of[pP,pS])p.exit(t8-.4,{y:'+=170'},.28,'in');
 // it stands alone now: swap in the bone without the neighbours' sockets
 {const jb=K.jaw(S,{x:0,y:0,s:1,gap:GAP,neighbours:false,seed:21}),nb=jb.parts.bone;jw.add(jb);jb.hide(-1);j.add(nb);j.kids=j.kids.filter(n=>n!==nb);j.kids.splice(j.kids.indexOf(j.parts.bone)+1,0,nb);nb.show(t8-.33);j.parts.bone.hide(t8-.33);j.parts.sockets[0].hide(t8-.33)}
 const f8=mkFear({x:286,y:1000,s:1.08,z:-90}).breathe();f8.show(t8-.16).hide(re+.8);f8.set(-1,{y:1760,s:.9,rot:0}).to(t8-.12,{y:1000,s:1.08,rot:2},.6,'back');f8.unfold(fe+.06,.5);S.sfx(fe,'whoosh',1);
 f8.to(pa-.05,{s:1.13,x:290,rot:5},.3,'back');
 // it is only paper on sticks: it shivers, topples like a cut-out and is gone
 f8.to(po-.06,{sx:.74},.1,'sine').to(po+.05,{sx:1,rot:1},.12,'sine').to(re-.06,{rot:-34,x:150,y:1090},.26,'in').to(re+.2,{rot:-84,x:-60,y:1330},.24,'lin').to(re+.44,{y:1840},.24,'in');for(const a of[f8.aL,f8.aR])a.fore.to(po,{rot:46},.4,'io');S.sfx(po-.04,'flip',.9);S.sfx(re,'whoosh',.7);S.sfx(re+.42,'thud',.8);
 const fc=forceps({x:X8+4*s8,y:Y8+22*s8,s:.94,low:true,z:40});fc.show(t8+.2).hide(pl+.8);fc.a.set(-1,{rot:7});fc.b.set(-1,{rot:-6});fc.set(-1,{x:1420,y:Y8-150,rot:-16}).to(t8+.26,{x:X8+4*s8,y:Y8+22*s8,rot:0},.5,'soft');fc.squeeze(pa-.06,1.4,.16,'in');S.sfx(pa,'tap',.7);
 fc.a.to(pl-.06,{rot:9},.18,'back');fc.b.to(pl-.06,{rot:-8},.18,'back');fc.to(pl+.1,{x:1480,y:Y8-190,rot:-20},.5,'in');S.sfx(pl,'snip',.6);S.sfx(pl+.14,'whoosh',.6);
 T.to(pa+.02,{rot:3.4},.14,'sine').to(pa+.2,{rot:-3},.18,'sine').to(pa+.42,{rot:2},.18,'sine').to(pa+.64,{rot:0},.3,'sine');
 const halo=S.glow({x:540,y:900,r:560,color:'#ffd27a',a:0,z:-200}).to(re+.1,{a:.55},.5,'out');
 A.add(bg,sun,halo,f8,jw,pP,pS,fc);S.A8=A;S.T8=T;S.J8=jw;
 S.cam.to(pu-.1,{s:1.05,x:-24,y:6},.8,'io').to(sa-.2,{s:1.05,x:24,y:6},.9,'io').to(be-.1,{s:1,x:0,y:0},.7,'io').to(t8+.1,{s:1.03,y:4},.9,'io').to(re,{s:1,y:0},.8,'io');}
 // ================================================================ b8b  TAKE HOME. Four lamps come down and light one by one: these are what decides
 {const A=S.A8,re=at('b8','reason'),pl=at('b8','pull'),de=at('b8','decide'),w=[at('b8','restorability'),at('b8','prognosis'),at('b8','cost'),at('b8','patient')];
 const lan=lantern({x:540,y:556,s:.8,z:-40});lan.from(pl+.42,{y:'-=420'},.6,'back').sway({rot:1.2,period:3.6});A.add(lan);S.sfx(pl+.62,'drop',.4);
 const R=92,rim=c=>{M.cut(c,G.add(G.ellipse(0,0,R+15),G.ellipse(0,0,R-3)),{color:'#ffd97a',to:'#94601a',lift:12,rough:.2,rim:2.4,paint:q=>M.foil(q,-R-16,-R-16,R*2+32,R*2+32,{a:.65})});for(let i=0;i<36;i++){const a=i*TAU/36;M.cut(c,G.ellipse(Math.cos(a)*(R+6),Math.sin(a)*(R+6),3.6),{color:'#fff0bd',to:'#a56c1c',lift:1.8,rough:0})}},field=c=>{M.cut(c,G.ellipse(0,0,R),{color:'#fff8e2',to:'#f3cf86',lift:0,rough:0});M.hole(c,G.ellipse(0,0,R-3),{color:'#fff8e2',to:'#f0c676',depth:9,rough:.1})};
 const gd={color:'#ffd97a',to:'#a86f1d',lift:5,rough:.2,rim:1.6},nv={color:'#2f4c93',to:'#111b40',lift:6,rough:.4,rim:1.7};
 const ICON=[
  c=>{M.cut(c,svg('M-30 62 C-34 34 -30 12 -20 2 C-10 -5 10 -5 20 2 C30 12 34 34 30 62 C12 70 -12 70 -30 62Z'),{color:'#eccb92',to:'#a87a40',lift:7,rough:.4,rim:1.6,paint:q=>M.lines(q,[0,1,2,3].map(i=>[[-30,14+i*13],[0,9+i*13],[30,14+i*13]]),{color:'#8d5a24',w:1.6,a:.5})});M.cut(c,G.strip([[-58,60],[0,70],[58,60]],[14,14]),{color:'#e58a92',to:'#a84258',lift:5,rough:.6})},
  c=>{for(const y of[-62,54])M.cut(c,G.rrect(-42,y,84,13,5),gd);for(const x of[-36,36])M.cut(c,G.rrect(x-4,-50,8,106,3),{...gd,lift:4});M.cut(c,svg('M-26 -48 L26 -48 C26 -20 8 -10 5 2 C8 14 26 26 26 54 L-26 54 C-26 26 -8 14 -5 2 C-8 -10 -26 -20 -26 -48Z'),{color:'#eaf6fc',to:'#a9cfe2',lift:5,rough:.1,rim:2});M.cut(c,svg('M-20 -26 C-10 -22 10 -22 20 -26 C16 -14 6 -8 3 0 L-3 0 C-6 -8 -16 -14 -20 -26Z'),{color:'#e8843a',to:'#b5521a',lift:3,rough:.2});M.cut(c,svg('M-22 53 C-18 34 -6 26 0 22 C6 26 18 34 22 53Z'),{color:'#e8843a',to:'#b5521a',lift:3,rough:.2});M.lines(c,[[[0,0],[0,24]]],{color:'#d2691e',w:3})},
  c=>{for(let i=0;i<4;i++){M.cut(c,G.ellipse(-30,54-i*15,38,13),{color:'#c98f2e',to:'#7a4a12',lift:4,rough:.1,rim:1.2});M.cut(c,G.ellipse(-30,50-i*15,38,13),{...gd,lift:2})}M.cut(c,G.ellipse(26,-6,47),{...gd,lift:9,rim:2.2,paint:q=>M.foil(q,-24,-56,100,100,{a:.7})});M.hole(c,G.ellipse(26,-6,37),{color:'#f3c050',to:'#b87a24',depth:5,rough:.1});M.cut(c,mv(svg(D.mini),26,-6,.44),{color:'#fff0bd',to:'#c08026',lift:5,rough:.2,rim:1.6})},
  c=>{M.cut(c,svg('M-62 74 C-60 36 -40 22 -14 18 L20 18 C44 22 60 38 62 74 C30 92 -30 92 -62 74Z'),{color:'#f0b54a',to:'#b8731f',lift:7,rough:.6,rim:1.8,paint:q=>{const L=[];for(let i=0;i<14;i++)L.push([[-62+i*10,14],[-62+i*10,92]]);M.lines(q,L,{color:'#fff0c4',w:3,a:.35})}});M.cut(c,G.rrect(-13,2,30,30,9),{color:'#c98a62',to:'#96573a',lift:4,rough:.2});M.cut(c,G.ellipse(2,-20,32,36),{color:'#dba27a',to:'#b0704a',lift:7,rough:.3,rim:1.6});M.cut(c,svg('M-32 -20 C-36 -58 -14 -72 8 -70 C34 -68 42 -44 35 -16 C30 -32 22 -40 8 -42 C-8 -40 -24 -38 -32 -20Z'),{color:'#3a2622',to:'#140c12',lift:5,rough:.5,rim:1.4});for(const x of[-10,14])M.cut(c,G.ellipse(x,-20,3.6,4.6),{color:'#2a1714',lift:0,rough:0});M.lines(c,[G.smooth([[-9,-2],[2,4],[13,-2]],false)[0]],{color:'#7a2a2a',w:4})}];
 const NAME=['Restorability','Prognosis','Cost','Patient preference'],P2=[[166,742],[914,742],[166,1000],[914,1000]],bx=[-R-22,-R-22,R+22,R+22];
 const lit=t=>w.map(q=>clamp((t-q+.05)/.16));
 // beams from the lit lamps meet on the tooth
 const beams=S.dyn((c,t)=>{const L=lit(t);c.globalCompositeOperation='screen';P2.forEach(([x,y],i)=>{if(!L[i])return;const v=x<540?1:-1,tx=540-v*40,ty=980+(i>1?70:0),a=Math.atan2(ty-y,tx-x),nx=-Math.sin(a),ny=Math.cos(a);c.globalAlpha=L[i];c.fillStyle=lg(c,x,y,tx,ty,[[0,'rgba(255,240,190,.85)'],[.55,'rgba(255,226,150,.5)'],[1,'rgba(255,220,130,.12)']]);path(c,[[[x+nx*60,y+ny*60],[tx+nx*170,ty+ny*170],[tx-nx*130,ty-ny*130],[x-nx*60,y-ny*60]]]);c.fill()})},{z:-60}).show(de);
 A.add(beams);A.kids=A.kids.filter(n=>n!==beams);A.kids.splice(A.kids.indexOf(S.J8),0,beams);
 const kiss=S.dyn((c,t)=>{const L=lit(t),k=(L[0]+L[1]+L[2]+L[3])/4;if(!k)return;c.globalCompositeOperation='screen';c.globalAlpha=k*.42;c.fillStyle=rgd(c,540,900,10,230,[[0,'rgba(255,248,214,.8)'],[.5,'rgba(255,236,170,.25)'],[1,'rgba(255,226,140,0)']]);c.fillRect(290,650,500,500)},{z:4}).show(de);A.add(kiss);
 // two columns on chains
 [[0,2],[1,3]].forEach((col,k)=>{const x=P2[col[0]][0],g=S.group({x,y:0,z:36,py:560,px:0});const ch=(y0,y1)=>free([-12,y0,12,y1],c=>{for(let y=y0+12,i=0;y<y1-6;y+=21,i++)M.cut(c,i%2?G.add(G.ellipse(0,y,7,13),G.ellipse(0,y,3,8.6)):G.rrect(-2.6,y-12,5.2,24,2.6),{color:'#edc15c',to:'#8d5a16',lift:3,rough:0,rim:.8})},{lift:7});g.add(ch(520,652),ch(836,912));
  for(const i of col){const y=P2[i][1],m=S.group({x:0,y}),ic=free(bx,ICON[i],{lift:7,res:1.4});m.add(free(bx,field,{shadow:0,lift:0}),ic);if(i===0){const cap=free([-70,-80,70,40],c=>{M.cut(c,svg('M-50 22 C-58 -8 -54 -44 -34 -50 C-20 -54 -12 -42 0 -42 C12 -42 20 -54 34 -50 C54 -44 58 -8 50 22 C44 34 36 28 28 18 C12 8 -12 8 -28 18 C-36 28 -44 34 -50 22Z'),{color:'#fffdf8',to:'#c9d6e4',lift:8,rough:.3,rim:2.2,paint:q=>M.foil(q,-60,-60,120,100,{a:.35})})},{lift:12,res:1.4});cap.set(-1,{y:-14}).to(w[0]+.16,{y:16},.34,'back');m.add(cap)}
   const dk=free(bx,c=>{c.fillStyle='rgba(12,18,48,.80)';path(c,G.ellipse(0,0,R-2));c.fill()},{shadow:0,lift:0,tex:.1});dk.to(w[i]-.06,{a:0},.14,'lin');m.add(dk,free(bx,rim,{lift:16,res:1.3}));m.to(w[i]-.05,{s:1.14},.14,'out').to(w[i]+.09,{s:1},.34,'back');
   const hot=S.glow({x:0,y:0,r:190,color:'#ffd27a',a:0});hot.to(w[i]-.05,{a:.8},.14,'out').to(w[i]+.2,{a:.32},.5,'io');m.add(hot);g.add(m);
   const lb=i===3?['Patient','preference']:[NAME[i]];if(i===3){const pw=measure('preference',36,700)+60;g.add(free([-pw/2-4,-50,pw/2+4,50],c=>{M.cut(c,G.rrect(-pw/2,-48,pw,96,14),{color:'#c9963a',lift:0,rough:.3,rim:1.4,paint:q=>{q.fillStyle=lg(q,-pw/2,-48,pw/2,48,BRASS);q.fillRect(-pw,-60,pw*2,120)}});M.hole(c,G.rrect(-pw/2+9,-39,pw-18,78,9),{color:'#f3cf78',to:'#d9a443',depth:4,rough:.2});txt(c,'Patient',0,-5,36,{color:'#1a1424'});txt(c,'preference',0,31,36,{color:'#1a1424'})},{x:0,y:y+134,lift:10}))}else g.add(plate(NAME[i],{x:0,y:y+122,size:36}));S.sfx(w[i]-.04,'tick',.8);S.sfx(w[i]+.02,'pop',.4)}
  g.set(-1,{y:-760}).to(de-.3+k*.1,{y:0},.62,'back').sway({rot:.5,period:4.4,phase:k*.5});A.add(g)});S.sfx(de-.1,'slide',.7);S.sfx(de+.2,'drop',.5);
 S.T8.to(w[3]+.42,{s:1.05},.18,'out').to(w[3]+.6,{s:1},.36,'io');S.cam.to(de-.1,{s:1,x:0,y:0},.6,'io');}
};
