// Do root canals make teeth brittle? Hero: a premolar built like a paper box, seen from its proximal side and cut from nine stacked sheets.
// Lingual cusp left, facial cusp right, mesial and distal walls are the front and back panels.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,noise1,createCanvas,font,hex,rgb})=>{
 const B=S.B,at=S.at.bind(S),P=c=>PAL[c]||c,smooth=u=>{u=clamp(u);return u*u*(3-2*u)};

 // ---------- free-form cut paper: real paper texture on shapes that bend every frame ----------
 const sw={};
 const pat=(c,col)=>{if(!sw[col]){const n=S.paper(G.rect(0,0,560,560),{color:col,rim:0,thick:0,rough:0,lit:0,shadow:0,res:1});S.nodes.pop();const q=createCanvas(512,512);const m=n.bake();q.getContext('2d').drawImage(m.face,m.x-14,m.y-14,m.w,m.h);sw[col]=c.createPattern(q,'repeat')}return sw[col]};
 const trace=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const line=(c,p,close)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()};
 const BIG=[[-3000,-3000],[3000,-3000],[3000,3000],[-3000,3000]];
 // shape on the canvas as a lit sheet: shadow, thickness, textured face, printed detail, rim light
 const cut=(c,s,{color,shadow=0,thick=2,rim=1,shade=0,paint,sh=.5}={})=>{const col=P(color);c.save();
  if(shadow){c.save();c.shadowColor=`rgba(3,9,32,${sh})`;c.shadowBlur=shadow;c.shadowOffsetX=shadow*.3;c.shadowOffsetY=shadow*.55;trace(c,s);c.fillStyle=col;c.fill('evenodd');c.restore()}
  if(thick>0){c.fillStyle=mix(col,'#0a1330',.36);for(let i=thick;i>0;i-=1.5){c.save();c.translate(i*.45,i);trace(c,s);c.fill('evenodd');c.restore()}}
  trace(c,s);c.fillStyle=pat(c,color);c.fill('evenodd');c.save();trace(c,s);c.clip('evenodd');if(paint)paint(c);
  if(shade>0){c.fillStyle=`rgba(5,12,38,${shade})`;c.fillRect(-3000,-3000,6000,6000)}
  if(rim>0){const a=c.globalAlpha;c.save();c.translate(1.7*rim,2.2*rim);trace(c,[BIG,...s]);c.fillStyle='rgba(255,255,255,.5)';c.fill('evenodd');c.restore();c.save();c.translate(-1.5*rim,-1.9*rim);trace(c,[BIG,...s]);c.fillStyle='rgba(4,10,34,.2)';c.fill('evenodd');c.restore();c.globalAlpha=a}
  c.restore();c.restore()};
 const dash=(c,p,col,w,o={})=>{c.save();c.strokeStyle=P(col);c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.setLineDash(o.d||[w*2.6,w*2.3]);c.lineDashOffset=o.off||0;line(c,p,o.close);c.stroke();c.restore()};
 // gold edge light along an outline
 const edgeGlow=(c,p,a,close=true,w=9)=>{if(a<=0)return;c.save();c.globalAlpha*=a;c.lineJoin=c.lineCap='round';line(c,p,close);c.strokeStyle='rgba(255,196,60,.16)';for(const k of[5.2,3.6,2.3]){c.lineWidth=w*k;c.stroke()}c.strokeStyle=PAL.gold;c.lineWidth=w;c.stroke();c.strokeStyle='rgba(255,246,214,.75)';c.lineWidth=w*.3;c.stroke();c.restore()};

 // ---------- the premolar. x: lingual (-) to facial (+), y 0 at the gum line, crown tips near -372, root tip 640 ----------
 const N=9,MID=4,DX=8,DY=-5.6,YB=-54,n1=noise1(41),n2=noise1(83),BASE={};
 const rough=(p,i)=>p.map(([x,y])=>[x+1.3*n1(y/21+i*3.1)+.7*n1(y/6+i),y+1.2*n2(x/19+i*5.3)]);
 const base=i=>{if(BASE[i])return BASE[i];const q=Math.abs(i-MID)/MID,k=1-.13*q**2.3,L=338-46*q*q,R=372-56*q*q,g=q>.7?266:246,f=v=>(v).toFixed(2);
  const p=(...a)=>a.map((v,j)=>f(v)).join(' ');
  const root=[['C',168*k,130,122*k,330,64*k,500],['C',46*k,570,34,636,16,640],['C',-6,640,-24,590,-46*k,500],['C',-108*k,330,-162*k,130,-172*k,0]].map(([a,...b])=>a+p(...b)).join(' ');
  const out=G.svg(`M${p(-172*k,0)} C${p(-190*k,-40,-224*k,-90,-220*k,-162)} C${p(-216*k,-.72*L,-166*k,-L,-114*k,-L)} C${p(-84*k,-L,-52*k,-g-30,0,-g)} C${p(48*k,-g-34,84*k,-R,118*k,-R)} C${p(170*k,-R,214*k,-.75*R,220*k,-172)} C${p(224*k,-95,192*k,-45,174*k,0)} ${root}`)[0];
  const l=L-40,r=R-42,h=g-38;
  const den=G.svg(`M${p(-171*k,0)} C${p(-180*k,-40,-196*k,-92,-191*k,-156)} C${p(-188*k,-.7*l,-154*k,-l,-114*k,-l)} C${p(-88*k,-l,-50*k,-h-26,0,-h)} C${p(46*k,-h-30,88*k,-r,117*k,-r)} C${p(156*k,-r,186*k,-.72*r,191*k,-164)} C${p(196*k,-96,184*k,-42,173*k,0)} ${root}`)[0];
  return BASE[i]={out,den,k,L,R,g}};
 const topY=(o,x)=>{for(let j=1;j<o.length;j++){const[a,b]=[o[j-1],o[j]];if(a[1]<-150&&b[1]<-150&&a[0]<=x&&b[0]>=x)return lerp(a[1],b[1],(x-a[0])/((b[0]-a[0])||1))}return -250};
 // cut the slot (half width hw) into an outline
 const slotPts=(o,hw)=>{const yl=topY(o,-hw),yr=topY(o,hw),r=Math.min(20,hw*.5),p=[];for(let y=yl;y<YB-r;y+=16)p.push([-hw,y]);for(let a=0;a<=4;a++){const q=a/4*Math.PI/2;p.push([-hw+r-r*Math.cos(q),YB-r+r*Math.sin(q)])}for(let a=4;a>=0;a--){const q=a/4*Math.PI/2;p.push([hw-r+r*Math.cos(q),YB-r+r*Math.sin(q)])}const u=[];for(let y=yr;y<YB-r;y+=16)u.unshift([hw,y]);return[...p,...u]};
 const slotted=(o,hw)=>{if(hw<5)return o;const s=slotPts(o,hw),out=[];let st=0;for(const v of o){const top=v[1]<-150&&Math.abs(v[0])<hw;if(st===0){if(top){out.push(...s);st=1}else out.push(v)}else if(st===1){if(!top){st=2;out.push(v)}}else out.push(v)}return out};
 const bend=(p,th)=>{if(!th)return p;return p.map(([x,y])=>{if(y>=0)return[x,y];const w=clamp(x/74,-1,1),a=th*Math.PI/180*w*smooth(-y/170),hx=w*150,c=Math.cos(a),s=Math.sin(a),X=x-hx;return[hx+X*c-y*s,X*s+y*c]})};
 // cusps cut down for the onlay, with a shoulder on the outside
 const YS=-190,reduce=(p,r)=>r?p.map(([x,y])=>{if(y>=YS)return[x,y];const c=112*Math.sign(x||1),out=Math.abs(x)>112;return[out?c+(x-c)*(1-.27*r):x,YS+(y-YS)*(1-.43*r)]}):p;
 // canal system, in the frame of the section (sheet 2)
 const CH='M-56 -196 C-54 -150 -52 -110 -44 -70 C-38 -40 -26 -20 -22 10 C-16 150 -10 330 0 470 C6 540 10 580 15 616 C18 580 18 540 18 470 C24 330 28 150 26 10 C30 -20 44 -40 50 -72 C58 -112 62 -156 64 -212 C48 -178 34 -160 4 -158 C-24 -158 -42 -172 -56 -196Z',CHs=G.svg(CH);
 const GPs=G.svg(`M-34 ${YB+1} L38 ${YB+1} C32 -30 28 -10 25 12 C27 150 23 330 18 470 C17 530 16 575 14 606 C10 575 6 530 1 470 C-8 330 -14 150 -20 12 C-24 -10 -28 -30 -34 ${YB+1}Z`);
 const CR=[[-80,YB-3],[-94,-34],[-108,-37],[-122,-12],[-140,-14],[-154,8],[-170,6],[-196,24]]; // fracture line: slot corner to just below the gum line
 const CUSP=[[-73,-900],[-73,YB-16],...CR,[-420,30],[-420,-900]];
 const BODY=[BIG,CUSP];
 const ENAM='enamel',DEN='dentin',ROOT='#dcb878';

 // state lives on the group: spread hw front fx fy frot fa back bx by brot ba vell pulp gp gpw crack brk red amal w1 w2 w3 df db slot
 const premolar=({x=540,y=1140,s=1,z=0,init={},press=false,amalBack=true}={})=>{const g=S.group({x,y,s,z}),V={spread:0,hw:80,front:0,fx:0,fy:0,frot:0,fa:1,back:0,bx:0,by:0,brot:0,ba:1,vell:0,pulp:0,gp:1,gpw:1,crack:0,cw:1,brk:0,red:0,amal:0,w1:0,w2:0,w3:0,df:0,db:0,dc:0,slot:0,ghost:0,dim:0,push:0,show:1,...init};g.set(-50,V);
  const val=t=>{const o={};for(const k in V)o[k]=g.get(k,t);return o};
  const panelPts=(i,v)=>{const o=bend(reduce(base(i).out,v.red),v.spread).filter(p=>p[1]<=YB);return rough([...o],i)};
  // one sheet of the stack; part: 'all' | 'body' | 'cusp'
  const sheet=(c,i,v,part)=>{const b=base(i),end=i<2||i>6,on=i<2?v.front:v.back,moved=i<2?(v.fx||v.fy||v.frot||v.fa<1||v.vell>0):(v.bx||v.by||v.brot||v.ba<1),whole=end&&on&&!moved;
   if(part==='cusp'&&end)return;
   let o=reduce(b.out,v.red),d=reduce(b.den,v.red);
   if(end){if(!whole){ // only the part below the box floor stays
     const l=[],r=[];let up=false;for(const p of o){if(p[1]>YB)(up?r:l).push(p);else up=true}o=[...l,[l[l.length-1][0]-4,YB],[r[0][0]+4,YB],...r]}
   }else{o=slotted(o,v.hw);d=slotted(d,v.hw)}
   o=rough(bend(o,v.spread),i);d=bend(d,v.spread);
   c.save();c.translate((i-MID)*DX,(i-MID)*DY);
   if(part!=='all'){trace(c,part==='cusp'?[CUSP]:BODY);c.clip('evenodd')}
   const depth=(i>6?.2:0)+(i-2)*.018;
   cut(c,[o],{color:ENAM,thick:i===2||whole?3:2,shadow:part==='body'?0:i===2?16:i===8||whole&&i===0?22:0,sh:.4,shade:clamp(depth+v.dim),paint:q=>{
     if(end){ // outer surface: enamel crown, cementum root, soft modelling
      const y0=whole?-30:-24;q.beginPath();q.moveTo(-320,22);q.quadraticCurveTo(0,y0*2-10,320,22);q.lineTo(320,900);q.lineTo(-320,900);q.closePath();q.fillStyle=pat(q,ROOT);q.fill();q.strokeStyle='rgba(120,78,34,.35)';q.lineWidth=3;q.beginPath();q.moveTo(-320,22);q.quadraticCurveTo(0,y0*2-10,320,22);q.stroke();
      if(whole){const gr=q.createRadialGradient(-50,-210,10,-20,-160,250);gr.addColorStop(0,'rgba(255,255,255,.5)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(150,110,60,.34)');q.fillStyle=gr;q.fillRect(-300,-420,600,480)}
     }else{trace(q,[d]);q.fillStyle=pat(q,DEN);q.fill();q.strokeStyle='rgba(150,96,40,.4)';q.lineWidth=2.4;q.stroke();
      if(i===2){q.save();trace(q,[d]);q.clip();q.strokeStyle='rgba(140,90,38,.17)';q.lineWidth=2;for(let a=0;a<26;a++)for(const e of[-1,1]){const y=-20-a*13,sx=e*(56+a*.6);q.beginPath();q.moveTo(sx,y);q.quadraticCurveTo(e*(120),y-10-a*2,e*230,y+30-a*5);q.stroke()}q.restore()}}
     if(i===2&&v.hw<79){ // chamber seen in the section
      q.save();q.beginPath();q.rect(-300,-420,600,420+YB+60);q.clip();trace(q,CHs.length?[bend(CHs[0],v.spread)]:CHs);q.fillStyle=v.amal>0?'#98a3b1':'#7a4a2a';q.fill();if(v.pulp>0){q.globalAlpha*=v.pulp;q.fillStyle=pat(q,'pulp');q.fill()}q.restore();
      if(v.pulp>0){q.save();q.globalAlpha*=v.pulp;trace(q,[bend(CHs[0],v.spread)]);q.strokeStyle='rgba(90,20,20,.45)';q.lineWidth=3;q.stroke();q.restore()}}
     if((i===0||i===1)&&v.show>0)canal(q,i,v,whole)
   }});
   if(part!=='all'){c.restore();c.save();c.translate((i-MID)*DX,(i-MID)*DY);c.lineJoin='round';c.beginPath();trace(c,[o]);c.clip();line(c,CR);c.strokeStyle=part==='cusp'?'rgba(110,66,26,.75)':'rgba(255,240,206,.8)';c.lineWidth=5;c.stroke()}
   c.restore();
   // orifice filled with gutta-percha, seen on the floor of the slot
   if(i===4&&v.gp>0&&v.hw>=5&&part!=='cusp'&&!v.amal){c.save();c.translate((2-MID)*DX+6,(3-MID)*DY);c.globalAlpha*=clamp(v.gpw*1.4);cut(c,G.ellipse(2,YB-4,Math.min(34,v.hw*.8),11),{color:'orange',thick:3});c.restore()}
   // amalgam: slot filled back to contour
   if(part==='cusp'){}else if(v.amal>0&&!end||v.amal>0&&end&&!whole&&(i>6?amalBack:true)){const o1=end?bend(b.out,v.spread):bend(b.out,v.spread),hw=v.hw-1,yl=topY(b.out,-hw),yr=topY(b.out,hw),p=[];for(let q=0;q<=14;q++){const X=lerp(-hw,hw,q/14);p.push([X,topY(b.out,X)-(1-Math.abs(X/hw)**2)*-6])}p.push([hw,YB+1],[-hw,YB+1]);c.save();c.translate((i-MID)*DX,(i-MID)*DY);cut(c,[rough(p,i+20)],{color:'#98a3b1',thick:2,shade:(i-0)*.03,paint:q=>{if(i>2)return;const gr=q.createLinearGradient(-hw,-260,hw,-40);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(.4,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(20,30,60,.3)');q.fillStyle=gr;q.fillRect(-hw,-420,2*hw,420)}});c.restore()}
  };
  const canal=(q,i,v,whole)=>{q.save();q.globalAlpha*=v.show;if(whole){q.beginPath();q.moveTo(-320,22);q.quadraticCurveTo(0,-66,320,22);q.lineTo(320,900);q.lineTo(-320,900);q.clip()}q.translate((2-i)*DX,(2-i)*DY);q.beginPath();q.rect(-200,YB-2,400,900);q.clip();trace(q,CHs);q.fillStyle='#6b3f22';q.fill();if(v.pulp>0){q.save();q.globalAlpha*=v.pulp;q.fillStyle=pat(q,'pulp');q.fill();q.restore()}
   if(v.gp>0){q.beginPath();q.rect(-200,lerp(620,YB-2,v.gp),400,900);q.clip();trace(q,GPs);q.fillStyle=pat(q,'orange');q.fill();q.strokeStyle='rgba(150,70,20,.55)';q.lineWidth=2;q.stroke()}q.restore()};
  const panel=(c,v,back)=>{const idx=back?[8,7]:[1,0],X=back?v.bx:v.fx,Y=back?v.by:v.fy,R=back?v.brot:v.frot,A=back?v.ba:v.fa;if(!(back?v.back:v.front)||A<=0)return;const vel=back?0:v.vell;if(!(X||Y||R||A<1||vel>0))return;
   c.save();c.globalAlpha*=A;c.translate(X,Y-160);c.rotate(R*Math.PI/180);c.translate(0,160);
   for(const i of idx){c.save();c.translate((i-MID)*DX,(i-MID)*DY);const p=[panelPts(i,v)];if(vel>0){c.save();c.globalAlpha*=lerp(1,i?.1:.2,vel);cut(c,p,{color:'white',thick:0,rim:0});c.restore();c.save();c.globalAlpha*=lerp(0,.75,vel);line(c,p[0],true);c.strokeStyle='rgba(255,250,235,.9)';c.lineWidth=i?2:4;c.stroke();c.restore()}
     else cut(c,p,{color:ENAM,thick:3,shadow:i?0:26,sh:.45,shade:back?.12:0,paint:q=>{const gr=q.createRadialGradient(-50,-210,10,-20,-160,250);gr.addColorStop(0,'rgba(255,255,255,.5)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(150,110,60,.34)');q.fillStyle=gr;q.fillRect(-300,-420,600,480)}});c.restore()}
   c.restore()};
  // outline of a missing proximal wall between the cusps
  const wallPts=(i,v)=>{const o=reduce(base(i).out,v.red),hw=80,p=[];for(let q=0;q<=12;q++){const X=lerp(-hw,hw,q/12);p.push([X,topY(o,X)])}p.push([hw,YB],[-hw,YB]);return bend(p,v.spread)};
  const wall=(c,i,a,v,t,cr)=>{if(a<=0)return;c.save();c.globalAlpha*=a;c.translate((i-MID)*DX,(i-MID)*DY);const p=wallPts(i,v);trace(c,[p]);c.fillStyle=cr?'rgba(12,20,44,.42)':'rgba(242,191,71,.2)';c.fill();dash(c,p,cr?'white':'gold',7,{close:true,off:-t*26});c.restore()};
  const backN=S.dyn((c,t)=>{const v=val(t);panel(c,v,true);for(let i=8;i>=5;i--)sheet(c,i,v,v.brk>0?'body':'all');wall(c,8,v.db,v,t);
   if(v.w3>0&&v.back){c.save();c.translate((7-MID)*DX,(7-MID)*DY);const p=wallPts(7,v);c.save();c.globalAlpha*=v.w3;trace(c,[p]);c.fillStyle='rgba(242,191,71,.42)';c.fill();c.restore();edgeGlow(c,p,v.w3,true,8);c.restore()}});
  const glow=S.dyn((c,t)=>{const a=g.get('slot',t);if(a<=0)return;c.save();c.globalAlpha*=a;const q=c.createRadialGradient(0,-170,10,0,-170,210);q.addColorStop(0,'rgba(255,214,110,.95)');q.addColorStop(.4,'rgba(247,186,60,.55)');q.addColorStop(1,'rgba(242,170,50,0)');c.globalCompositeOperation='screen';c.fillStyle=q;c.fillRect(-230,-400,460,460);c.restore()});
  const frontN=S.dyn((c,t)=>{const v=val(t);
   if(v.ghost>0){} // rest position drawn after the sheets
   for(let i=4;i>=0;i--)sheet(c,i,v,v.brk>0?'body':'all');
   if(v.brk>0){c.save();c.globalAlpha*=1;const b=v.brk;c.translate(-150*b-150,46*b+10);c.rotate(-24*b*Math.PI/180);c.translate(150,-10);const w={...v,dim:v.dim+g.get('cdim',t)};for(let i=6;i>=2;i--)sheet(c,i,w,'cusp');c.restore()}
   else if(v.crack>0){c.save();c.translate((2-MID)*DX,(2-MID)*DY);const CV=[...CR.slice(0,-2),[-165,5]],n=v.crack*(CV.length-1),p=CV.slice(0,Math.floor(n)+1),f=n%1;if(f>0&&CV[p.length])p.push([lerp(p[p.length-1][0],CV[p.length][0],f),lerp(p[p.length-1][1],CV[p.length][1],f)]);const q=bend(p,v.spread);c.lineJoin=c.lineCap='round';if(q.length>1){line(c,q);for(const[W,a]of[[30,.12],[20,.18],[13,.3]]){c.lineWidth=W*v.cw;c.strokeStyle=`rgba(255,96,44,${a})`;c.stroke()}c.lineWidth=7*v.cw;c.strokeStyle='#2a120b';c.stroke()}c.restore()}
   panel(c,v,false);
   // walls that still stand, lit
   const arm=e=>{const o=slotted(reduce(base(2).out,v.red),80),p=o.filter(q=>q[1]<=YB+2&&(e<0?q[0]<=-60:q[0]>=60));return bend(e<0?[...p,[-168,YB+2]]:[...p],v.spread)};
   if(v.w1>0||v.w2>0){c.save();c.translate((2-MID)*DX,(2-MID)*DY);edgeGlow(c,arm(-1),v.w1,true,8);edgeGlow(c,arm(1),v.w2,true,8);c.restore()}
   wall(c,0,v.df,v,t,v.dc);
   if(v.ghost>0){c.save();c.globalAlpha*=v.ghost;c.translate((2-MID)*DX,(2-MID)*DY);const o=base(2).out;const sl=slotted(o,v.hw);for(const e of[-1,1]){const p=sl.filter(q=>q[1]<-96&&(e<0?q[0]<=-v.hw:q[0]>=v.hw));c.save();c.globalAlpha*=.8;dash(c,p,'#14213f',8,{d:[14,14]});c.restore();dash(c,p,'#fffdf6',4,{d:[14,14]})}c.restore()}
  });
  g.v=val;g.parts={backN,glow,frontN};
  if(press){ // round-nosed gold foot: it wedges between the cusps, so its height follows from the shape it touches
   const R=118,ps=S.group({x:0,y:0}),col=o=>S.paper(o.sh,{color:o.c,to:o.to,lift:14,thick:4,res:1,paint:o.p});
   const nose=[];for(let a=0;a<=180;a+=6)nose.push([R*Math.cos(a*Math.PI/180),R*Math.sin(a*Math.PI/180)]);
   ps.add(S.paper(G.rect(-58,-900,116,860),{color:'navy2',to:'#101a33',lift:12,thick:4,res:1,paint:c=>{c.fillStyle='rgba(143,179,230,.28)';c.fillRect(-40,-900,14,860)}}),S.paper([[[-R,-64],[R,-64],...nose]],{color:'gold',to:'gold2',lift:18,thick:5,paint:c=>{c.fillStyle='rgba(110,66,10,.3)';c.fillRect(-200,-40,400,9);const q=c.createRadialGradient(-40,20,6,-20,20,120);q.addColorStop(0,'rgba(255,250,220,.55)');q.addColorStop(1,'rgba(255,250,220,0)');c.fillStyle=q;c.fillRect(-150,-100,300,240)}}),S.paper(G.rrect(-R-14,-96,2*R+28,40,10),{color:'gold',to:'gold2',lift:12,thick:4}));
   const contact=v=>{const o=bend(slotted(base(3).out,v.hw),v.spread);let y=1e9;for(const[px,py]of o){const d=px-2;if(Math.abs(d)<R&&py<-60)y=Math.min(y,py-Math.sqrt(R*R-d*d))}return y};
   // push: 0 lifted, 1 touching; follow: extra travel after a cusp breaks
   ps.get=function(p,t){if(p!=='y')return Object.getPrototypeOf(this).get.call(this,p,t);const v=val(t),q=v.push;return lerp(-900,contact(v),q)+g.get('extra',t)};
   g.add(backN,glow,ps,frontN);g.parts.press=ps}
  else g.add(backN,glow,frontN);
  return g};
 // bench block: root seen through tinted resin
 const block=(g,w=300,h=900,yt=86)=>{const back=S.paper([[[-w-34,yt+24],[w-34,yt+24],[w-34,yt+h],[-w-34,yt+h]]],{color:'#16233f',to:'navy2',lift:20,thick:4,res:1}),top=S.paper([[[-w-34,yt+24],[-w+44,yt-34],[w+44,yt-34],[w-34,yt+24]]],{color:'blue',to:'blue2',lift:4,thick:0,res:1}),side=S.paper([[[w-34,yt+24],[w+44,yt-34],[w+44,yt+h],[w-34,yt+h]]],{color:'#111c36',lift:10,thick:0,res:1}),face=S.paper([[[-w-34,yt+24],[w-34,yt+24],[w-34,yt+h],[-w-34,yt+h]]],{color:'blue2',to:'navy2',lift:0,thick:0,a:.42,res:1,shadow:0});
  g.add(back,side,top,face);const n=g.kids.length;g.kids=[...g.kids.slice(n-4,n-1),...g.kids.slice(0,n-4),face];return{back,top,side,face}};


 // gold-lidded restoration: onlay over both cusps with a tongue that closes the slot and the open front. Same nine-sheet stack.
 const onlay=()=>{const sl=[];for(let i=8;i>=0;i--){const b=base(i),o=b.out,rd=reduce(o,1),iA=o.findIndex(p=>p[1]<YS),iB=o.length-1-[...o].reverse().findIndex(p=>p[1]<YS),top=o.slice(iA,iB+1),under=rd.slice(iA,iB+1),tongue=i<=6,p=[...top];let st=0;
   for(let j=under.length-1;j>=0;j--){const v=under[j],mid=Math.abs(v[0])<78;if(tongue&&mid){if(!st){p.push([78,v[1]],[77,YB-18],[72,YB-7],[60,YB+1],[-60,YB+1],[-72,YB-7],[-77,YB-18]);st=1}}else{if(st===1){p.push([-78,v[1]]);st=2}p.push([v[0],v[1]+1])}}
   sl.push([i,rough(p,i+40)])}
  return S.dyn(c=>{for(const[i,p]of sl){c.save();c.translate((i-MID)*DX,(i-MID)*DY);cut(c,[p],{color:'#e9f0fb',thick:i===0?4:2,shadow:i===8||i===0?18:0,sh:.35,shade:i*.022,paint:i?null:q=>{const g=q.createLinearGradient(-200,-380,160,-60);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.35,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(74,112,176,.34)');q.fillStyle=g;q.fillRect(-300,-420,600,480)}});c.restore()}})};

 S.world('stage',{y:985});S.opts.scrim=true;S.dust({n:12});S.nodes.slice(-12).forEach(n=>{n.o.order=-56});

 // testing machine that frames the bench shots
 const frame=()=>{const f=S.group({z:-50});for(const X of[92,988])f.add(S.paper(G.rect(X-30,560,60,1200),{color:'navy2',to:'#101a33',lift:18,thick:4,res:1,paint:c=>{c.fillStyle='rgba(143,179,230,.22)';c.fillRect(X-22,560,8,900);for(let y=720;y<1400;y+=86){c.fillStyle='rgba(6,10,24,.55)';c.beginPath();c.arc(X+6,y,8,0,7);c.fill()}}}));
  f.add(S.paper(G.rrect(-30,642,1140,66,12),{color:'blue',to:'navy2',lift:20,thick:6,res:1,paint:c=>{for(const X of[92,988]){c.fillStyle=PAL.gold2;c.beginPath();c.arc(X,675,14,0,7);c.fill();c.fillStyle='rgba(60,36,6,.6)';c.fillRect(X-10,672,20,6)}c.fillStyle='rgba(6,10,24,.4)';c.fillRect(470,642,150,80)}}));return f};

 // ===== 1. The hook: press down, the lingual cusp breaks, the missing walls are the gap =====
 const tb=at('b1','break'),tm=at('b1','Missing'),t2=B.b2.t0;
 S.headline('b1',{sub:'What the lab and patient data show'});
 const fr1=frame(),h1=premolar({x:560,y:1166,s:.99,press:true,init:{push:.95}});block(h1,356);
 h1.to(-.4,{push:1},tb-.55+.4,'io').to(tb-.6,{spread:5.94},.6,'in').to(tb-.3,{crack:1},.3,'in');
 h1.set(tb,{brk:.02}).to(tb+.01,{brk:1},.75,'bounce').to(tb,{spread:.6},.4,'spring').to(tb,{extra:24},.14,'in').to(tb+.3,{extra:0,push:.3},.95,'io');
 h1.to(tm-.1,{df:1,db:1},.35,'out').to(tm-.05,{slot:1},.5,'out').to(at('b1','explain'),{slot:.45},.6,'sine').to(at('b1','better'),{slot:.95},.5,'sine').to(at('b1','brittle')-.05,{cdim:.42},.45,'sine');
 S.sfx(.1,'slide',.4).sfx(tb-.28,'tear',.7).sfx(tb,'snip',.8).sfx(tb+.28,'thud',.8).sfx(tm-.1,'pop',.5);
 S.cam.to(0,{s:1.0},.01).to(tb+.1,{s:1.05,x:-14,y:6},1.6,'io').to(t2-.6,{s:1,x:0,y:0},.9,'io');
 h1.to(t2-.42,{push:-2.6},.5,'in');h1.exit(t2-.42,{y:'+=1000',rot:-3},.55,'in');fr1.exit(t2-.4,{y:'+=700',a:0},.4,'in');S.sfx(t2-.35,'whoosh',.5);

 // ===== 2. Same mouth: the arch, the pair lifted out, the punch test =====
 const tRF=at('b2','root-filled'),tV=at('b2','vital'),tw=at('b2','twins'),tS=at('b2','Strength'),tT=at('b2','toughness'),t3=B.b3.t0;
 {const A=S.group({x:540,y:1052,z:-30}),a=338,b=372,mx=93*Math.PI/180,C=[];for(let i=0;i<=400;i++){const q=i/400*mx;C.push([a*Math.sin(q),-b*Math.cos(q),0,q])}for(let i=1;i<C.length;i++)C[i][2]=C[i-1][2]+Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]);const LL=C[400][2];
  const band=[];for(let q=-104;q<=104;q+=4)band.push([a*Math.sin(q*Math.PI/180),-b*Math.cos(q*Math.PI/180)]);
  A.add(S.paper(G.strip(band,u=>150+34*Math.pow(Math.abs(u-.5)*2,2)),{color:'gum',to:mix('gum','pulp',.3),lift:26,thick:6,res:1}));
  const tt=[['i',66,46],['i',52,44],['c',58,58],['p',55,74],['p',54,74],['m',82,88],['m',78,84]],sum=tt.reduce((q,v)=>q+v[1]+3,0),k=LL/sum;let pos=0;const pr={};
  tt.forEach(([ty,md,bl],j)=>{const mid=(pos+md/2+1.5)*k;pos+=md+3;const c=C.find(q=>q[2]>=mid)||C[400],w=md*k/2,h=bl*k/2;
   for(const e of[-1,1]){const ang=e*c[3]*180/Math.PI,sh=ty==='m'?G.rrect(-w,-h,2*w,2*h,w*.55):ty==='p'?G.ellipse(0,0,w,h):ty==='c'?G.poly(G.smooth([[-w,h*.2],[-w*.5,-h*.8],[0,-h],[w*.5,-h*.8],[w,h*.2],[w*.5,h*.9],[-w*.5,h*.9]])[0]):G.rrect(-w,-h*.72,2*w,h*1.4,h*.5);
    const mark=ty==='p'&&j===4,n=S.paper(sh,{x:e*c[0],y:c[1],rot:ang,color:'enamel',to:mix('enamel','dentin',.4),lift:10,thick:5,px:0,py:0,paint:q=>{q.strokeStyle='rgba(140,96,50,.5)';q.lineCap='round';q.lineWidth=4;q.beginPath();if(ty==='m'){q.moveTo(-w*.6,0);q.lineTo(w*.6,0);q.moveTo(-w*.25,0);q.lineTo(-w*.3,-h*.62);q.moveTo(w*.2,0);q.lineTo(w*.25,h*.62)}else if(ty==='p'){q.moveTo(-w*.55,h*.1);q.lineTo(w*.55,h*.1)}else if(ty==='i'){q.globalAlpha=.5;q.moveTo(-w*.6,h*.3);q.lineTo(w*.6,h*.3)}q.stroke();if(mark){q.globalAlpha=1;q.fillStyle=e>0?'#98a3b1':PAL.enamel;if(e>0){q.beginPath();q.ellipse(0,0,w*.42,h*.34,0,0,7);q.fill();q.fillStyle=PAL.orange;q.beginPath();q.arc(0,0,w*.24,0,7);q.fill()}}}});
    A.add(n);if(mark)pr[e]={n,x:540+e*c[0],y:1052+c[1],lx:e*c[0],ly:c[1],ang}}});
  A.from(t2-.12,{y:'+=1000',rot:5},.8,'soft').sfx(t2-.05,'slide',.5);
  for(const[e,tt0]of[[1,tRF],[-1,tV-.12]]){const m=pr[e];m.n.to(tt0-.3,{s:1.28,lift:26},.3,'back');const ring=S.paper(G.add(G.ellipse(0,0,46,58),G.ellipse(0,0,36,48)),{x:m.lx,y:m.ly,rot:m.ang,color:'gold',lift:8,thick:2,px:0,py:0});A.add(ring);ring.from(tt0-.3,{s:.4,a:0},.35,'back');S.sfx(tt0-.3,'pop',.5)}
  A.exit(tw+.32,{y:'+=1050',rot:-4},.55,'in');
  const V=premolar({x:418,y:1020,s:.46,z:20,init:{hw:0,back:0,front:0,pulp:1,gp:0}}),R=premolar({x:662,y:1020,s:.46,z:20,init:{hw:44,back:0,front:0,pulp:0,gp:1,amal:1}});
  R.from(tRF-.12,{x:pr[1].x,y:pr[1].y,s:.1,rot:40},.62,'soft').sway({rot:1.2,period:3});V.from(tV-.24,{x:pr[-1].x,y:pr[-1].y,s:.1,rot:-40},.62,'soft').sway({rot:1.2,period:3,phase:.5});
  R.exit(tw+.36,{y:'-=60',s:.3,a:0},.4,'in');V.exit(tw+.36,{y:'-=60',s:.3,a:0},.4,'in');
 }
 const RX=[232,848],DY0=1086,cm=[];
 S.text('23 pairs',{x:540,y:688,size:104,color:'yellow',lift:10}).from(tw+.62,{s:.5,a:0},.45,'back').exit(t3-.25,{a:0,y:'-=60'},.3);
 S.text('extracted teeth',{x:540,y:768,size:42,color:'enamel',weight:600}).from(tw+.72,{y:'+=30',a:0},.4).exit(t3-.25,{a:0,y:'-=60'},.3);
 RX.forEach((X,i)=>{const g=S.group({x:X,y:0,z:10}),die=[];
  g.add(S.paper(G.rect(-58,DY0+6,116,124),{color:'night',lift:0,thick:0,rim:0}));
  const slug=S.group({x:0,y:DY0});slug.add(S.paper(G.rect(-54,-66,108,66),{color:'dentin',to:mix('dentin','marrow',.35),lift:4,thick:2,rough:.6}));
  g.add(slug,S.paper(G.rect(-190,DY0,136,132),{color:'steel',to:'#8b9bb0',lift:14,thick:5,rough:.6}),S.paper(G.rect(54,DY0,136,132),{color:'steel',to:'#8b9bb0',lift:14,thick:5,rough:.6}));
  const halves=[[-176,122],[54,122]].map(([x,w])=>S.paper(G.rect(x,DY0-66,w,66),{color:'dentin',to:mix('dentin','marrow',.35),lift:10,thick:3,rough:.6}));g.add(...halves);
  const whole=S.paper(G.rect(-176,DY0-66,352,66),{color:'dentin',to:mix('dentin','marrow',.35),lift:10,thick:3,rough:.6});g.add(whole);
  const pn=S.group({x:0,y:DY0-66});pn.add(S.paper(G.rect(-52,-760,104,760),{color:'gold',to:'gold2',lift:16,thick:4,res:1,rough:.5,paint:c=>{c.fillStyle='rgba(255,250,220,.4)';c.fillRect(-34,-760,14,760);c.fillStyle='rgba(110,66,10,.28)';c.fillRect(-60,-26,120,7)}}),S.paper(G.rrect(-84,-330,168,54,12),{color:'gold2',to:'#a86f14',lift:12,thick:4}));g.add(pn);
  const tag=S.tag(i?'Root-filled':'Vital',{x:0,y:DY0+186,size:42,color:i?'orange':'pulp',ink:i?'night':'enamel'});g.add(tag);
  g.from(tw+.42,{y:'+=900'},.66,'soft');
  const p0=DY0-66-330;pn.set(-5,{y:p0-1750}).to(tw+.42,{y:p0},.66,'soft').to(Math.max(tS-.1,tw+1.09),{y:DY0-66-60},.5,'io');const hit=tT+.12;pn.to(hit-.14,{y:DY0-66},.14,'in').to(hit,{y:DY0},.16,'in').to(hit+.45,{y:DY0-66-250},.55,'io');
  whole.t1=hit;halves.forEach(h=>h.t0=hit);slug.t0=hit;slug.to(hit,{y:DY0+132},.26,'bounce');slug.t1=hit+.62;
  // the punched disc, turned to face the viewer
  const dc=S.paper(G.ellipse(0,0,76),{x:X,y:DY0+100,color:'dentin',to:mix('dentin','marrow',.35),lift:16,thick:8,z:40,px:0,py:0,paint:c=>{for(let k=0;k<150;k++){const a=k*2.39996,r=6*Math.sqrt(k);if(r>70)break;c.fillStyle='rgba(120,74,28,.42)';c.beginPath();c.arc(r*Math.cos(a),r*Math.sin(a),2.5,0,7);c.fill()}}});
  const X2=540+(i?92:-92);dc.t0=hit+.5;dc.set(hit+.49,{s:.7,fold:80}).to(hit+.5,{x:X2},.65,'io').to(hit+.5,{y:884,s:1,fold:0},.4,'out').to(hit+.9,{y:910},.35,'bounce');cm.push(dc);
  if(!i)S.sfx(tw+.42,'slide',.5).sfx(hit,'thud',.9).sfx(hit+.55,'pop',.5);
  g.parts={g,pn};pn.to(t3-.34,{y:'-=1500'},.5,'in');g.exit(t3-.34,{y:'+=700'},.48,'in');dc.to(t3-.36,{y:'+=760'},.46,'in');dc.t1=t3+.3;
 });
 {const st=S.group({x:540,y:990,z:36});st.add(S.paper('M-15 8 L15 8 L20 206 L-20 206Z',{color:'gold2',to:'#a86f14',lift:8,thick:3}),S.paper(G.rrect(-86,204,172,24,10),{color:'gold2',to:'#a86f14',lift:10,thick:4}),S.paper(G.rrect(-184,-4,368,20,9),{color:'gold',to:'gold2',lift:12,thick:4}));st.from(tw+.5,{y:'+=900'},.66,'soft').exit(t3-.36,{y:'+=700'},.45,'in')}

 // ===== 3. Water: two dentin slabs filled to scale, 30 px per percent, one zero baseline =====
 const t4=B.b4.t0,Y0=1236,U=30,tdis=at('b4','disagrees'),wa=at('b3','found')-.1,wb=at('b3','moisture')+.1;
 const GX=[300,780],GV=[12.35,12.10],gg=GX.map((X,i)=>{const g=S.group({x:X,y:0,z:10,px:0,py:Y0+20}),H=15.2*U,lv=S.group({});S.nodes.pop();lv.to(wa,{m:1},wb-wa,'sine');
  g.add(S.paper(G.add(G.rrect(-150,Y0-H,300,H+34,22),G.rect(-112,Y0-14.4*U,224,14.4*U)),{color:'dentin',to:mix('dentin','marrow',.35),lift:20,thick:6}));
  const back=S.paper(G.rect(-114,Y0-14.4*U-2,228,14.4*U+4),{color:'night',to:'#22304f',lift:0,thick:0,rim:0,shadow:0});g.add(back);g.kids.unshift(g.kids.pop());
  g.add(S.dyn((c,t)=>{const m=lv.get('m',t),h=GV[i]*U*m;if(m<=0)return;const wob=7*(1-m)+Math.max(0,1-(t-wb)/1.2)*4*(m>=1?1:1),p=[];for(let x=-112;x<=112;x+=8)p.push([x,Y0-h+Math.sin(x/34+t*7+i)*wob*(t>wb+1.2?0:1)]);c.save();line(c,[...p,[112,Y0],[-112,Y0]],true);c.fillStyle=pat(c,'blue2');c.fill();c.clip();const gr=c.createLinearGradient(0,Y0-h,0,Y0);gr.addColorStop(0,'rgba(143,179,230,.75)');gr.addColorStop(.25,'rgba(80,130,210,.2)');gr.addColorStop(1,'rgba(16,30,70,.4)');c.fillStyle=gr;c.fillRect(-120,Y0-h-20,240,h+20);for(let b=0;b<9;b++){const u=((t*.35+b*.37)%1),x=-90+((b*53)%180),y=Y0-u*h;c.fillStyle='rgba(230,242,255,.35)';c.beginPath();c.arc(x+Math.sin(t*2+b)*5,y,3+b%3*1.6,0,7);c.fill()}c.restore();c.strokeStyle='rgba(235,245,255,.9)';c.lineWidth=4;line(c,p);c.stroke()}));
  g.add(S.dyn(c=>{c.fillStyle='rgba(246,239,221,.85)';for(const k of[5,10]){c.fillRect(-112,Y0-k*U-1.5,26,3);c.font=font(34,600);c.textBaseline='middle';c.fillText(k+'%',-80,Y0-k*U)}}));
  g.from(t3-.02+i*.08,{rot:i?88:-88,y:'+=60',a:0},.75,'back');
  const cn=S.counter({x:X,y:706,size:112,dp:2,suffix:'%',color:i?'orange':'enamel',from:0,z:30});cn.from(wa,{a:0,y:'+=40'},.3,'out').to(wa,{v:GV[i]},wb-wa,'sine');
  const tg=S.tag(i?'Root-filled':'Vital',{x:X,y:1284,size:42,color:i?'orange':'pulp',ink:i?'night':'enamel',z:40}).from(t3+.35+i*.1,{y:'+=60',a:0},.4,'back');
  cn.exit(tdis-.15,{a:0,y:'-=50'},.3);tg.exit(tdis+.05,{a:0,y:'+=80'},.35,'in');
  g.to(t4+.12,{rot:i?2.5:-2.5},.4,'io').to(t4+.55,{rot:i?-3:3},.42,'io');
  g.to(tdis-.05+i*.06,{rot:i?100:-100,x:X+(i?330:-330)},.75,'in');g.to(tdis+.1,{y:'+=260'},.6,'in');g.t1=tdis+.85;return g});
 // the fear: water leaving the slab
 {const dr=at('b3','drying');GX.forEach((X,i)=>{for(let k=0;k<5;k++){const n=S.paper(D.drop,{x:X-78+k*39,y:Y0-70-(k*137%190),s:.2+.05*(k%2),color:'sky',to:'blue2',lift:8,thick:4,z:24});const a=dr-.1+k*.09+i*.04;n.from(a,{s:0},.3,'back').to(a+.22,{y:'-=330',x:'+='+((k-2)*9)},1.15,'in');n.exit(a+1.0,{a:0},.36)}});S.sfx(dr-.05,'drop',.4)}
 S.sfx(t3,'slide',.5).sfx(wa,'drop',.6).sfx(tdis,'whoosh',.6).sfx(tdis+.55,'thud',.7);
 // one level line at the vital value, so the gap on the right is readable
 S.dyn((c,t)=>{const u=E.out(clamp((t-wb+.15)/.6));if(u<=0)return;const y=Y0-GV[0]*U;dash(c,[[GX[0]-150,y],[lerp(GX[0]-150,GX[1]+150,u),y]],'gold',5,{d:[16,12]})},{z:35}).exit(tdis-.15,{a:0},.25);

 // ===== 4. The other side: beams cut from the root, same load, the treated one snaps first =====
 const t5=B.b5.t0,tn=Math.min(at('b4','2019')-.15,at('b4','disagrees')+.72),ttr=at('b4','treated'),tts=at('b4','tested'),twk=at('b4','weaker'),rows=[800,1118],BX=648,HL=262,BT=62;
 {const L=S.group({});S.nodes.pop();L.to(tts-.1,{m:.8},twk-tts+.12,'io').to(twk+.1,{m:1},Math.max(.6,at('b4','controls')-twk),'sine');const bow=t=>46*L.get('m',t);
  const rg=S.group({z:12});
  rows.forEach((Y,i)=>{ // supports and tooth lying on its side, root to the right
   for(const e of[-1,1])rg.add(S.paper([[[BX+e*(HL-26)-44,Y+BT/2+92],[BX+e*(HL-26),Y+BT/2],[BX+e*(HL-26)+44,Y+BT/2+92]]],{color:'steel',to:'#8b9bb0',lift:12,thick:4}));
   rg.add(S.paper(G.rrect(BX-HL-46,Y+BT/2+90,2*HL+92,20,8),{color:'navy2',to:'blue',lift:12,thick:4}))});
  rg.from(tn-.15,{x:'+=900'},.7,'soft');
  rows.forEach((Y,i)=>{const tr=i===1,tt=premolar({x:92,y:Y,s:.5,z:20,init:{hw:tr?44:0,pulp:tr?0:1,gp:tr?1:0,amal:tr?1:0}});tt.set(-40,{rot:-90}).from(tn+i*.12,{x:'-=520'},.7,'soft').to(ttr+.1,{x:'-=70'},.5,'io').exit(t5-.2,{x:'-=560'},.45,'in');
   const bm=S.group({x:0,y:0,z:26});const D0=S.dyn((c,t)=>{const y=Y,b=bow(t),sn=tr?E.out(clamp((t-twk)/.34)):0,f=x=>b*(1-((x-BX)/HL)**2),mk=(x0,x1,jag)=>{const a=[],q=[];for(let k=0;k<=16;k++){const x=lerp(x0,x1,k/16);a.push([x,y-BT/2+f(x)]);q.unshift([x,y+BT/2+f(x)])}if(jag>0)return[...a,[x1+9,y-BT/4+f(x1)],[x1-8,y+f(x1)],[x1+7,y+BT/4+f(x1)],...q];if(jag<0)return[...a,...q,[x0+7,y+BT/4+f(x0)],[x0-8,y+f(x0)],[x0+9,y-BT/4+f(x0)]];return[...a,...q]};
     const pt=q=>{q.strokeStyle='rgba(140,90,38,.28)';q.lineWidth=2.5;for(let k=-2;k<=2;k++){q.beginPath();for(let x=BX-HL;x<=BX+HL;x+=20)q.lineTo(x,y+k*11+f(x)+2*Math.sin(x/40+k));q.stroke()}if(tr){q.strokeStyle=PAL.orange;q.lineWidth=16;q.beginPath();for(let x=BX-HL;x<=BX+HL;x+=12)q.lineTo(x,y-BT/2+f(x)+3);q.stroke()}};
     const o={color:'dentin',thick:5,shadow:18,sh:.45,paint:pt};
     if(sn<=0)cut(c,[mk(BX-HL,BX+HL,0)],o);else for(const e of[-1,1]){c.save();const X=BX+e*(HL-26),Y1=y+BT/2;c.translate(X,Y1);c.translate(e*7*sn,0);c.rotate(-e*sn*15*Math.PI/180);c.translate(-X,-Y1);cut(c,[e<0?mk(BX-HL,BX-14,1):mk(BX-14,BX+HL,-1)],o);c.restore()}});bm.add(D0);
   bm.from(ttr-.1+i*.1,{x:'-=470'},.6,'soft').exit(t5-.2,{x:'+=1000'},.45,'in');
   S.tag(tr?'Treated':'Matched control',{x:tr?150:216,y:Y+138,size:36,color:tr?'orange':'cream',z:44}).from(ttr+.05+i*.1,{s:.5,a:0},.4,'back').exit(t5-.3,{a:0},.25)});
  // one gold loader with two noses per beam: identical travel on both rows
  const ld=S.group({z:40}),arm=Y=>[S.paper(G.rrect(BX-130,Y-152,1010-BX+130+14,46,10),{color:'gold',to:'gold2',lift:16,thick:5}),...[-1,1].map(e=>S.paper([[[-26,-108],[26,-108],[26,-26],...[...Array(9)].map((_,k)=>[26*Math.cos(k/8*Math.PI),-26+26*Math.sin(k/8*Math.PI)]),[-26,-26]]],{x:BX+e*88,y:Y-BT/2,color:'gold',to:'gold2',lift:12,thick:4,px:0,py:0}))];
  ld.add(S.paper(G.rrect(984,rows[0]-190,44,rows[1]-rows[0]+130,12),{color:'gold2',to:'#a86f14',lift:14,thick:5}),...arm(rows[0]),...arm(rows[1]));
  S.confetti(twk,{x:BX-8,y:rows[1]+60,r:150,n:12,a0:-150,a1:-30,z:46,colors:['dentin','tan','enamel']});
  const og=Object.getPrototypeOf(ld).get;ld.get=function(p,t){const v=og.call(this,p,t);return p==='y'?v+bow(t)*(1-(88/HL)**2):v};
  ld.set(-9,{y:-46}).from(tn+.15,{y:'-=560'},.7,'soft').to(tts-.5,{y:0},.4,'io');ld.exit(t5-.25,{y:'-=700'},.45,'in');
  rg.exit(t5-.2,{x:'+=1000'},.45,'in');
  S.sfx(tn-.1,'slide',.5).sfx(ttr-.05,'slide',.4).sfx(twk,'snip',1).sfx(twk+.05,'thud',.6);
  S.cam.to(tts-.2,{s:1.05,y:40},1.1,'io').to(t5-.4,{s:1,y:0},.7,'io')}

 // ===== 5 and 6. The box: root canal costs 5%, both end walls gone costs 63% =====
 const t6=B.b6.t0,t7=B.b7.t0,HX=318,CY=1244,FULL=470;
 const h5=premolar({x:HX,y:1140,s:.94,press:true,init:{push:.2,hw:0,front:1,back:1,pulp:1,gp:0,show:0}});block(h5,268);
 h5.from(t5-.12,{x:'-=760'},.7,'soft');
 {const w=at('b5','walls'),ex=at('b5','extracted'),rc=at('b5','root'),ct=at('b5','cost'),p5=at('b5','5%');
  h5.to(w-.08,{fx:-34,fy:26,bx:30,by:-22},.32,'out').to(w+.42,{fx:0,fy:0,bx:0,by:0},.4,'io');
  h5.to(ex-.05,{vell:1,show:1},.6,'io');
  h5.to(rc-.35,{hw:46},.35,'out').to(rc-.1,{pulp:0},.35,'io');
  const f=K.file(S,{x:-10,y:-150,s:1.0,rot:0,len:400});h5.add(f);const kk=h5.kids;kk.splice(kk.indexOf(h5.parts.frontN)+1,0,kk.pop());
  f.set(-1,{y:-560});f.t0=rc-.5;f.to(rc-.45,{y:140},.42,'io').to(rc,{y:70},.16,'sine').to(rc+.16,{y:165},.18,'sine').to(rc+.36,{y:-760},.36,'in');f.t1=rc+.74;
  h5.to(rc+.4,{gp:1},Math.max(.35,ct-rc-.35),'io');
  // press: same load, cusp spread 1.05 times the intact spread
  h5.to(ct-.25,{push:1},.4,'io').to(ct+.12,{ghost:1},.2).to(ct+.15,{spread:2.31},.4,'out').to(p5+.75,{spread:0,push:.25},.55,'io').to(p5+.8,{ghost:0},.3);
  S.sfx(t5-.05,'slide',.5).sfx(w-.05,'flip',.4).sfx(rc-.4,'slide',.4).sfx(ct+.12,'thud',.5).sfx(p5-.05,'snip',.6);
  // both ridges gone
  const mo=at('b6','MOD'),cv=at('b6','cavity'),rd=at('b6','ridges'),c6=at('b6','cost'),p6=at('b6','63%');
  h5.to(p5+.55,{vell:0},.4,'io');
  h5.to(mo-.06,{fx:-46,fy:40},.28,'out').to(mo+.2,{fy:760,fx:-120,frot:-26},.62,'in').to(mo+.55,{fa:0},.25);
  h5.to(cv-.15,{hw:80},.45,'io');
  h5.to(rd-.12,{bx:44,by:-40},.22,'out').to(rd+.1,{by:760,bx:150,brot:22},.62,'in').to(rd+.45,{ba:0},.25).to(rd+.3,{slot:.9},.4,'out').to(c6+.3,{slot:.35},.5);
  h5.to(c6-.3,{push:1},.42,'io').to(c6+.1,{ghost:1},.2).to(c6+.13,{spread:5.94},.5,'out');
  h5.exit(t7+.08,{x:'-=800'},.45,'in');
  S.sfx(mo-.05,'slide',.5).sfx(mo+.75,'thud',.5).sfx(rd+.1,'whoosh',.4).sfx(rd+.65,'thud',.5).sfx(c6+.13,'thud',.6);
  // columns: 500 px = the stiffness of the intact tooth
  const col=(X,lost,label,num,tin,tcut)=>{const rem=FULL*(1-lost/100),cut0=FULL-rem,W=172,top=CY-FULL,g=S.group({z:14});
   const jag=y=>{const p=[],r=noise1(lost);for(let i=0;i<=12;i++)p.push([X-W/2+W*i/12,y+(i%12?((i%2?1:-1)*Math.min(5,cut0*.16)):0)]);return p};
   g.add(S.dyn((c,t)=>{if(t<tcut)return;const a=clamp((t-tcut)/.3);c.globalAlpha*=a;dash(c,[[X-W/2+4,CY-rem],[X-W/2+4,top],[X+W/2-4,top],[X+W/2-4,CY-rem]],'cream',4,{d:[10,10]})}));
   g.add(S.paper([[[X-W/2,CY],...jag(CY-rem),[X+W/2,CY]]],{color:'steel',to:'#93a5bd',lift:16,thick:5,rough:.4,res:1.1}));
   const pc=S.paper([[[X-W/2,top],[X+W/2,top],...jag(CY-rem).reverse()]],{color:'yellow',to:'gold2',lift:14,thick:5,rough:.4,px:X,py:CY-rem-cut0/2});
   // steel until it is lost
   const sk=S.paper([[[X-W/2,top],[X+W/2,top],...jag(CY-rem).reverse()]],{color:'steel',to:'#aebccf',lift:14,thick:5,rough:.4});sk.t1=tcut;pc.t0=tcut;g.add(sk,pc);
   pc.to(tcut,{x:lost>20?'+=24':'+=62',y:lost>20?'-=8':'+=4',rot:lost>20?6:16},.28,'out').to(tcut+.28,{y:'+=1000',rot:lost>20?74:150,x:'+=60'},.95,'in');pc.t1=tcut+1.25;
   g.from(tin,{y:'+=640'},.7,'soft');
   const n=S.text(num,{x:X,y:top-62,size:104,color:'yellow',lift:9,z:40}).from(tcut-.05,{s:.4,a:0},.42,'back'),l=S.text(label,{x:X,y:CY+38,size:36,weight:600,color:'enamel',lift:5,z:40}).from(tin+.35,{a:0,y:'+=24'},.35,'out');
   for(const q of[g,n,l])q.exit(t7+.08,{y:'+=760'},.42,'in');S.sfx(tcut,'tear',.7)};
  col(716,5,'Root canal','5%',t5+.25,p5-.05);col(936,63,'MOD cavity','63%',t6-.05,p6-.05);
  S.text('Cusp stiffness lost',{x:826,y:634,size:40,weight:600,color:'enamel',lift:5,z:40}).from(t5+.7,{a:0,y:'+=20'},.4,'out').exit(t7+.08,{a:0},.25);
  S.paper(G.rrect(626,CY,400,9,4),{color:'gold',lift:6,z:42}).from(t5+.3,{sx:0},.5,'out').exit(t7+.08,{y:'+=760'},.42,'in')}

 // ===== 7. Patients: 1,639 dots, then the two cavity types in the jaw =====
 const t8=B.b8.t0;{const n16=at('b7','1600'),tc=at('b7','cusps'),br=at('b7','broke'),mod=at('b7','MOD'),mo=at('b7','MO'),COLS=60,TOT=1639,GP=14.6,x0=540-(COLS-1)*GP/2,y0=712;
  const pn=S.group({z:4});pn.add(S.paper(G.rrect(52,640,976,650,38),{color:'#1b2030',to:'#17223a',lift:24,thick:4,rough:.4,res:1}));
  const fa=t7+.86,fb=n16+.55;pn.add(S.dyn((c,t)=>{const k=clamp((t-fa)/(fb-fa)),raw=(TOT+70)*E.sine(k),n=Math.min(TOT,Math.ceil(raw));c.fillStyle=PAL.steel;for(let i=0;i<n;i++){const X=x0+(i%COLS)*GP,Y=y0+Math.floor(i/COLS)*GP,a=clamp((raw-i)/70);const r=4.9*(.5+.5*a);c.beginPath();c.arc(X,Y,r,0,7);c.fill()}}));
  const cn=S.counter({x:540,y:1180,size:116,color:'yellow',from:0});cn.bakeV=(f=>v=>f(v))(cn.bakeV);const cc={};cn.bakeV=v=>{const s=Math.round(v).toLocaleString('en-US');if(!cc[s]){const q=S.text(s,{size:116,color:'yellow'});S.nodes.pop();cc[s]=q.bake()}return cc[s]};
  cn.to(fa,{v:TOT},fb-fa,'sine');cn.from(fa-.02,{a:0},.2,'out');pn.add(cn);const lb=S.text('root-filled back teeth',{x:540,y:1260,size:40,weight:600,color:'enamel',lift:4});lb.from(fa-.02,{a:0},.2,'out');pn.add(lb);
  pn.from(t7+.47,{y:'+=760'},.65,'soft').exit(tc-.5,{y:'-=60',s:.8,a:0},.42,'in');S.sfx(t7+.45,'slide',.5).sfx(fb-.1,'tick',.5);
  const ridge=(X,i)=>{const g=S.group({x:X,y:1086,s:.86,z:16});
   const gum=S.paper('M-350 700 L-350 330 C-350 190 -300 60 -212 6 C-196 -6 -178 -6 -168 10 C-60 -26 60 -26 172 10 C182 -6 200 -6 216 6 C304 60 352 190 352 330 L352 700Z',{color:'gum',to:mix('gum','pulp',.3),lift:20,thick:6,res:1}),bn=S.paper('M-310 700 L-310 350 C-310 220 -268 122 -200 84 C-184 74 -170 74 -160 88 L164 88 C174 74 190 74 204 84 C270 122 312 220 312 350 L312 700Z',{color:'bone',to:mix('bone','marrow',.4),lift:4,thick:0,res:1,paint:c=>{const n=noise1(5+i);for(let k=0;k<150;k++){const x=n(k*1.7)*330,y=390+n(k*2.3+9)*330,r=6+Math.abs(n(k*3.1))*14;c.fillStyle=k%2?'rgba(176,132,74,.7)':'rgba(140,98,50,.35)';c.beginPath();c.ellipse(x,y,r,r*.7,k,0,7);c.fill()}}});
   const sock=S.paper([base(4).out.filter(p=>p[1]>=30).map(([x,y])=>[x+(x>0?22:-22),y+10])],{color:'pdl',lift:0,thick:0,rim:0,shadow:0});
   const tt=premolar({x:0,y:0,s:1,init:i?{front:1,back:0,hw:80,amal:1,cw:.6}:{hw:80,amal:1}});g.add(gum,bn,sock,tt);
   g.from(tc-.28+i*.12,{y:'+=760'},.7,'soft').exit(t8-.36,{y:'+=800'},.42,'in');return tt};
  const A=ridge(326,0),Q=ridge(816,1);
  A.to(br-.22,{crack:1},.22,'in');A.set(br,{brk:.02}).to(br+.01,{brk:.5},.7,'bounce');
  Q.to(mo-.1,{crack:.55},.7,'out');
  S.sfx(tc-.2,'slide',.5).sfx(br-.2,'tear',.7).sfx(br,'snip',.8).sfx(mo-.1,'tear',.4);
  S.tag('MOD',{x:326,y:664,size:46,color:'gold',z:50}).from(mod-.1,{s:.4,a:0},.4,'back').exit(t8-.36,{a:0},.22);S.tag('MO or DO',{x:816,y:664,size:46,color:'cream',z:50}).from(mo-.1,{s:.4,a:0},.4,'back').exit(t8-.36,{a:0},.22)}

 // ===== 8. Count the walls, find the gap, bring the lid =====
 const t9=B.b9.t0,t10=B.b10.t0,h8=premolar({x:540,y:1150,s:1.05,init:{back:1,hw:80,dc:1}});block(h8);
 const lid=S.group({px:236,py:-196});lid.add(onlay());h8.add(lid);
 {const ct=at('b8','count'),gn=at('b8','gone'),pw=at('b8','proximal'),cv=at('b8','covering'),us=at('b8','usually'),eu=at('b8','European');
  h8.from(t8-.12,{y:'+=1000'},.7,'soft');S.sfx(t8-.05,'slide',.5);
  const num=(k,x,y,t)=>{const g=S.group({x,y});g.add(S.paper(G.ellipse(0,0,42),{color:'gold',to:'gold2',lift:12,thick:4}),S.text(String(k),{size:62,color:'night',lift:0,thick:0,shadow:0,rim:0,y:1}));h8.add(g);g.from(t,{s:.2,a:0},.4,'back').exit(us-.15,{s:.3,a:0},.3,'in');S.sfx(t,'tap',.6)};
  const gap=Math.max(.24,(pw-.35-ct)/3);[['w1',1,-150,-166],['w2',2,142,-166],['w3',3,26,-258]].forEach(([w,k,x,y],i)=>{const t=ct-.05+i*gap;h8.to(t,{[w]:1},.25,'out').to(t+.3,{[w]:.72},.3,'sine').to(us-.1,{[w]:0},.4,'io');num(k,x,y,t)});
  h8.to(pw-.05,{df:1},.4,'out').to(pw+.32,{w1:.4,w2:.4,w3:.4},.35,'sine').to(cv-.35,{df:.0},.5,'io');
  h8.to(us,{red:1},.6,'io');
  lid.set(-5,{y:-66}).from(cv-.62,{rot:104,x:'+=150',y:'-=40'},.85,'soft').sfx(cv-.6,'whoosh',.5);lid.sway({y:4,period:2.6});
  S.cam.to(ct-.2,{s:1.09,y:-6},1.6,'io').to(t9-.5,{s:1,y:0},.7,'io')}

 S.headline('b9',{text:'Small trials\nso far'});S.headline('b6',{text:'Both ridges\ngone'});
 // ===== 9. How firm is that? 60 patients on a balance that keeps moving =====
 h8.to(t9-.3,{y:'+=1000'},.5,'in');
 {const sm=at('b9','small'),ct=at('b9','crown'),tr=at('b9','trials'),sl=at('b9','still'),bl=K.balance(S,{x:540,y:922,s:.93,arm:300,z:20});
  const cr=S.paper(G.tf(G.svg(D.lowerMolarCrown),{s:.6}),{x:0,y:236,color:'#fffaf0',to:'#ecdcbb',lift:14,thick:6}),cb=S.group({x:0,y:128});cb.add(S.paper(G.rrect(-82,-72,164,144,26),{color:'#eaf2fd',to:'#b4c9e8',lift:14,thick:7,paint:c=>{c.strokeStyle='rgba(42,84,160,.4)';c.lineWidth=6;c.beginPath();c.moveTo(-44,-18);c.quadraticCurveTo(0,26,44,-18);c.moveTo(0,4);c.lineTo(0,44);c.stroke()}}));
  bl.parts.left.add(cr);bl.parts.right.add(cb);for(const p of[bl.parts.left,bl.parts.right])p.kids.unshift(p.kids.pop());bl.parts.left.add(S.tag('Crown',{x:0,y:334,size:42,color:'cream'}));bl.parts.right.add(S.tag('Composite',{x:0,y:334,size:42,color:'sky'}));
  bl.from(t9+.1,{y:'+=900'},.7,'soft');S.sfx(t9,'slide',.5);
  bl.tilt(t9+.5,5,.6,'sine');bl.tilt(t9+1.1,-6,.7,'sine');let q=t9+1.8,d=[-1.4,-4.6,-2,-3.8,-2.4,-3.6];for(const a of d){if(q>t10)break;bl.tilt(q,a,.62,'sine');q+=.62}
  bl.exit(t10-.14,{y:'+=1000'},.45,'in');
  [['Crown',252,'cream'],['Composite',828,'sky']].forEach(([l,X,c],i)=>{const gr=K.grid(S,{shape:'mini',cols:10,rows:3,x:X,y:1246,gap:42,s:.33,color:i?'sky':'enamel',z:30});gr.forEach((n,k)=>n.from((i?tr:ct)-.12+k*.016,{y:'+=300',rot:-50},.45,'back').to(t10-.02+k*.003,{y:'+=500'},.36,'in'));gr.on.forEach(n=>{S.nodes=S.nodes.filter(z=>z!==n)});gr.forEach(n=>n.t1=t10+.55)});
  const N0=S.group({x:540,y:0,z:48});N0.add(S.text('60',{x:0,y:1222,size:112,color:'yellow'}),S.text('patients',{x:0,y:1296,size:36,weight:600,color:'enamel',lift:4}));S.sfx(ct-.05,'tick',.5).sfx(tr-.05,'tick',.5);N0.exit(t10-.02,{a:0},.22);N0.from(sl-.05,{a:0,y:'+=40'},.35,'out')}

 // ===== 10. Take-home: keep the walls, cover the cusps =====
 {const de=Math.max(at('b10','dentin'),t10+.35),co=at('b10','control'),yo=at('b10','You'),kp=at('b10','keep'),wl=at('b10','walls'),cu=at('b10','cusps'),cv=at('b10','cover');
  h8.to(t10+.12,{y:'-=1000'},.75,'soft');S.sfx(t10,'slide',.5);
  for(const e of[-1,1]){const g=S.group({x:540+e*404,y:850,z:-20});g.add(S.paper(G.rect(-66,-126,132,252),{color:'night',to:'#22304f',lift:0,thick:0,rim:0,shadow:0}),S.paper(G.add(G.rrect(-92,-152,184,304,20),G.rect(-64,-124,128,248)),{color:'dentin',to:mix('dentin','marrow',.35),lift:18,thick:5}),S.text('?',{size:170,color:e>0?'orange':'cream',lift:6}));g.from(de-.1+(e>0?.1:0),{y:'+=260',a:0,rot:e*14},.6,'soft').sway({rot:2,y:7,period:3.4,phase:e*.2}).exit(yo-.1,{a:0,x:`${e>0?'+':'-'}=170`},.45,'in')}
  S.sfx(de-.1,'pop',.5);
  h8.to(co-.05,{w1:1},.35,'out').to(wl-.08,{w2:1},.35,'out').to(kp-.08,{w3:1},.35,'out');S.sfx(co-.05,'tap',.5).sfx(wl-.08,'tap',.5).sfx(kp-.08,'tap',.5);
  lid.to(cu-.1,{y:-84},.35,'out').to(cv-.02,{y:0},.26,'in');S.sfx(cv+.22,'tap',1).sfx(cv+.24,'thud',.6);h8.to(cv+.22,{sy:.985},.07,'out').to(cv+.29,{sy:1},.4,'spring').to(cv+.24,{w1:1,w2:1},.3,'out');
  S.cam.to(kp-.2,{s:1.06},2.2,'io')}

 // grid cover: the same hero, larger, caught mid-break under the press
 const hc=premolar({x:566,y:1296,s:1.2,press:true,init:{push:1,brk:.36,df:1,db:1,slot:.95}});block(hc,330);hc.coverOnly=true;h1.sub=true;
 S.coverAt=tm+.5;S.coverCam={s:1,x:0,y:0};
};
