// Small access, stronger tooth?  A contour-map relief: every tooth, wall and floor is a height field cut into stacked sheets.
// Hero: an upper first molar seen from above whose centre is a camera iris. The blades carry the tooth's own anatomy, the hole is the access.
// Rule: a dashed gold line means "not shown yet" (fracture and survival in patients, and the empty ninja stop in the healing cohort).
const M=require('../kit2/material.js');
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font,createCanvas})=>{
 const B=S.B,at=(...a)=>S.at(...a),TAU=Math.PI*2,rad=a=>a*Math.PI/180;
 const only=(process.env.SET||'').split(',').filter(Boolean),on=k=>!only.length||only.includes(k); // SET=neck,lab previews single sets
 S.opts.backdrop=[1,4,3];S.opts.frame=false;S.opts.glowAt=[540,985];
 S.world('house');
 S.headline('b1',{sub:'Ninja access in an upper first molar'})
  .headline('b2',{text:'More dentin\nkept',sub:'Neck dentin lost after access and shaping'})
  .headline('b3',{sub:'Ninja vs traditional access, lab tests'})
  .headline('b4',{sub:'Average load to break, in newtons'})
  .headline('b5',{text:'The cost\nin time',sub:'Extra time, one experienced operator'})
  .headline('b6',{sub:'MB2 found, same 60 extracted teeth'})
  .headline('b7',{sub:'Extracted upper first molars'})
  .headline('b8',{sub:'54 of 289 teeth had smaller openings'})
  .headline('b9',{sub:'As small as finding every canal allows'});

 // ---------- height field -> closed contour loops -> stacked sheets ----------
 const field=(f,x0,y0,x1,y1,st)=>{const nx=Math.round((x1-x0)/st),ny=Math.round((y1-y0)/st),V=new Float64Array((nx+3)*(ny+3)).fill(-1e3);for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)V[(j+1)*(nx+3)+i+1]=f(x0+i*st,y0+j*st);return{V,w:nx+3,h:ny+3,x0:x0-st,y0:y0-st,st}};
 const SEG=[[],[[3,0]],[[0,1]],[[3,1]],[[1,2]],[[3,0],[1,2]],[[0,2]],[[3,2]],[[2,3]],[[2,0]],[[0,1],[2,3]],[[2,1]],[[1,3]],[[1,0]],[[0,3]],[]];
 const iso=(F,lv,min=14)=>{const{V,w,h,x0,y0,st}=F,nx=new Map(),P=(i,j,e)=>e===0?j*w+i:e===2?(j+1)*w+i:e===3?-(j*w+i)-1:-(j*w+i+1)-1,pt=k=>{const hz=k>=0,q=hz?k:-k-1,i=q%w,j=(q-i)/w,a=V[q],b=V[hz?q+1:q+w],u=clamp((lv-a)/((b-a)||1e-9),.002,.998);return hz?[x0+(i+u)*st,y0+j*st]:[x0+i*st,y0+(j+u)*st]};
  for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const q=j*w+i,c=(V[q]>=lv?1:0)|(V[q+1]>=lv?2:0)|(V[q+w+1]>=lv?4:0)|(V[q+w]>=lv?8:0);for(const[a,b]of SEG[c])nx.set(P(i,j,a),P(i,j,b))}
  const out=[];for(const s of[...nx.keys()]){if(!nx.has(s))continue;const p=[];let k=s;while(nx.has(k)){p.push(pt(k));const n=nx.get(k);nx.delete(k);k=n}if(p.length>=min)out.push(p)}return out};
 const smoothP=(p,n=2)=>{for(;n-->0;)p=p.map((v,i)=>{const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length];return[(a[0]+2*v[0]+b[0])/4,(a[1]+2*v[1]+b[1])/4]});return p};
 const segD=(px,py,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy||1));return[Math.hypot(px-a[0]-dx*t,py-a[1]-dy*t),t]};
 const lineD=(px,py,l,closed)=>{let m=1e9;for(let i=0;i<l.length-(closed?0:1);i++)m=Math.min(m,segD(px,py,l[i],l[(i+1)%l.length])[0]);return m};
 const inside=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
 const thin=(p,n=2)=>p.filter((_,i)=>i%n===0||i===p.length-1),cv=(p,cl=false)=>G.smooth(p,cl)[0];
 const ramp=(st,u)=>{for(let i=1;i<st.length;i++)if(u<=st[i][0]){const[a,p]=st[i-1],[b,q]=st[i];return mix(p,q,clamp((u-a)/((b-a)||1)))}return st[st.length-1][1]};
 const relief=(c,F,lv,col,o={})=>lv.forEach((v,i)=>{const s=iso(F,v,o.min).map(p=>smoothP(p,o.ease??2));if(!s.length)return;const k=col(v,i);M.cut(c,s,{color:Array.isArray(k)?k[0]:k,to:Array.isArray(k)?k[1]:undefined,lift:typeof o.lift==='function'?o.lift(i):o.lift??5,rim:o.rim??1,rough:o.rough??.5,sh:o.sh??.5,tex:o.tex??.4,seed:(o.seed||3)+i})});
 const levels=(a,b,n)=>[...Array(n)].map((_,i)=>lerp(a,b,i/(n-1)));
 // clip a loop to a half plane: keep points with x*nx+y*ny<=k
 const halfP=(p,nx,ny,k)=>{const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=a[0]*nx+a[1]*ny-k,v=b[0]*nx+b[1]*ny-k;if(u<=0)o.push(a);if(u*v<0){const t=u/(u-v);o.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}return o};
 const half=(s,nx,ny,k)=>s.map(p=>halfP(p,nx,ny,k)).filter(p=>p.length>2);
 const off=n=>{n.t0=1e9;return n};                       // baked only, drawn by hand
 const face=(c,n)=>{const m=n.bake();c.drawImage(m.face,m.x,m.y,m.w,m.h)};
 const cast=(c,n,L=[[1,8,14,.5],[0,3,5,.4]])=>{const m=n.bake(),A=c.globalAlpha;for(const[i,dx,dy,a]of L){const h=m.sh[i];c.globalAlpha=A*a;c.drawImage(h.c,m.x-h.p+dx,m.y-h.p+dy,h.w,h.h)}c.globalAlpha=A};
 const LO=+(process.env.KIT_LO||1),lazy=f=>{let v;return()=>v||(v=f())};
 // out-of-focus foreground: a sheet baked, blurred once, drawn as one bitmap
 const blurred=(n,px,o={})=>{off(n);let b=null;const get=()=>{if(b)return b;const m=n.bake(),k=.5*LO,P=px*4,cw=Math.ceil((m.w+2*P)*k),ch=Math.ceil((m.h+2*P)*k),a=createCanvas(cw,ch),x=a.getContext('2d');x.filter=`blur(${px*k}px)`;x.drawImage(m.face,P*k,P*k,m.w*k,m.h*k);return b={a,x:m.x-P,y:m.y-P,w:m.w+2*P,h:m.h+2*P}};return S.dyn(c=>{const q=get();c.drawImage(q.a,q.x,q.y,q.w,q.h)},o)};
 const radial=(c,x,y,r,st)=>{const g=c.createRadialGradient(x,y,0,x,y,r);for(const[o,k]of st)g.addColorStop(o,k);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 // dashed gold line = not shown yet. Little strips of gold paper laid along a crack that nobody has seen. Animate v 0-1
 const dashed=(pts,o={})=>{const p=o.smooth?cv(pts):pts,L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=L[L.length-1],pt=d=>{let i=1;while(i<L.length-1&&L[i]<d)i++;const u=clamp((d-L[i-1])/((L[i]-L[i-1])||1));return[lerp(p[i-1][0],p[i][0],u),lerp(p[i-1][1],p[i][1],u)]},on=o.on||30,gp=o.gap||19,w=o.w||11;
  const n=S.dyn((c,t,n)=>{const v=n.get('v',t)*T;if(v<=0)return;c.lineCap='butt';c.lineJoin='round';const st=(W0,col,dx,dy,k)=>{c.strokeStyle=col;c.lineWidth=W0;for(let a=2;a<v;a+=on+gp){const e=Math.min(v,a+on);if(e-a<4)continue;c.beginPath();const s=pt(a-k);c.moveTo(s[0]+dx,s[1]+dy);for(let q=a+5;q<e;q+=5){const z=pt(q);c.lineTo(z[0]+dx,z[1]+dy)}const z=pt(e+k);c.lineTo(z[0]+dx,z[1]+dy);c.stroke()}};
   st(w+3,'rgba(16,6,2,.42)',4,7,1);st(w+4.5,'#3a1c08',.6,1,2);st(w,'#d3921f',0,0,0);st(w*.66,PAL.yellow,-.9,-1.2,-1);st(1.6,'#fff6d0',-w*.3,-w*.32,-3)},o);n.set(-1,{v:0});return n};

 // ================= THE HERO: upper first molar from above, access = iris =================
 const RX=395,RY=425,R=252,RP=R+30,NB=8,NINJA=57,CONS=184,TRAD=R+8;
 const XY=l=>l.map(([a,b,h])=>h===undefined?[a*RX,b*RY]:[a*RX,b*RY,h]);
 const crownOut=cv(XY([[-1.0,-.62],[-.95,-.85],[-.75,-.985],[-.48,-1.0],[-.24,-.95],[-.05,-.885],[.12,-.945],[.36,-.975],[.58,-.92],[.76,-.79],[.87,-.57],[.93,-.30],[.965,-.02],[1.01,.28],[1.05,.56],[1.02,.82],[.86,.985],[.62,1.02],[.42,.975],[.25,.92],[.07,.975],[-.18,1.03],[-.46,1.03],[-.70,.95],[-.85,.79],[-.915,.55],[-.945,.28],[-.935,.03],[-.965,-.2],[-1.0,-.42]]),true);
 // cusp crests, oblique ridge, marginal ridges, Carabelli: polylines of x, y, height
 const RIDGE=[[[-.90,-.34,.62],[-.72,-.50,.80],[-.52,-.57,.99],[-.30,-.60,.80],[-.10,-.66,.60]],[[-.52,-.57,.99],[-.34,-.38,.74],[-.17,-.20,.46]],[[-.52,-.57,.99],[-.54,-.78,.68],[-.54,-.98,.50]],[[.06,-.64,.58],[.22,-.58,.78],[.42,-.53,.95],[.62,-.40,.78],[.80,-.18,.60]],[[.42,-.53,.95],[.33,-.34,.76],[.20,-.13,.62],[.03,.10,.62],[-.14,.28,.80],[-.32,.46,1.03]],[[.42,-.53,.95],[.46,-.76,.66],[.48,-.98,.50]],[[-.84,.24,.62],[-.62,.38,.80],[-.32,.46,1.03],[-.08,.58,.82],[.10,.66,.62]],[[-.32,.46,1.03],[-.34,.24,.76],[-.32,.06,.48]],[[-.32,.46,1.03],[-.34,.74,.68],[-.32,1.0,.50]],[[.32,.70,.56],[.44,.62,.72],[.60,.56,.86],[.76,.46,.74],[.91,.30,.58]],[[.60,.56,.86],[.54,.38,.64],[.48,.24,.44]],[[.60,.56,.86],[.68,.78,.60],[.72,.98,.48]],[[-.90,-.34,.62],[-.915,-.16,.56],[-.895,.04,.56],[-.84,.24,.62]],[[.80,-.18,.60],[.905,-.02,.55],[.94,.14,.55],[.91,.30,.58]],[[-.80,.60,.50],[-.71,.73,.58],[-.60,.86,.50]]].map(XY);
 // fissures: path, width, depth
 const FISS=[[[[-.04,-1.0],[-.03,-.72],[-.04,-.45],[-.10,-.22],[-.16,-.03]],.017,.62],[[[-.16,-.03],[-.36,-.09],[-.56,-.06],[-.76,-.08]],.018,.62],[[[-.76,-.08],[-.83,-.24]],.013,.4],[[[-.76,-.08],[-.83,.10]],.013,.4],[[[-.16,-.03],[.0,.0],[.16,.06],[.38,.10],[.62,.08]],.010,.24],[[[.76,-.02],[.62,.08],[.42,.18],[.28,.34],[.21,.56],[.23,.78],[.25,.97]],.018,.62],[[[.62,.08],[.77,.16]],.013,.4],[[[-.92,.50],[-.74,.57],[-.56,.72],[-.48,.93]],.013,.30],[[[-.36,-.09],[-.46,-.26]],.009,.24],[[[-.56,-.06],[-.52,.14]],.009,.24],[[[.42,.18],[.36,.02]],.009,.2],[[[.05,-.45],[-.04,-.45],[-.14,-.50]],.008,.2],[[[.24,.44],[.38,.42]],.009,.2],[[[.21,.52],[.08,.44]],.009,.2]].map(([l,w,d])=>[thin(cv(XY(l))),w*RX,d]);
 const crownThin=thin(crownOut),n1=noise1(5),n2=noise1(9);
 const crownH=(x,y)=>{if(!inside(crownOut,x,y))return -1;const X=x+n1(y/70)*8,Y=y+n2(x/70)*8;let s=0;for(const l of RIDGE)for(let i=0;i<l.length-1;i++){const[d,t]=segD(X,Y,l[i],l[i+1]);s+=Math.exp((lerp(l[i][2],l[i+1][2],t)-(Math.sqrt(d*d+400)-20)/RX*1.42)*18)}
  const e=lineD(x,y,crownThin,true);let h=Math.min(Math.max(Math.log(s)/18,.42-e/RX*1.1),.38+e/RX*2.8);for(const[l,w,D0]of FISS){const d=lineD(X,Y,l);if(d<w*3)h-=D0*Math.exp(-((d/w)**2))}return h};
 const CL=[.12,.20,.28,.36,.43,.50,.57,.64,.655,.71,.78,.85,.92,.98],CR=[[0,'#7d4f28'],[.14,'#a8763f'],[.30,'#cfa86c'],[.43,'#e3cda2'],[.57,'#efe0c4'],[.72,'#f7efde'],[.86,'#fdf9ef'],[1,'#ffffff']];
 const crownF=lazy(()=>field(crownH,-440,-450,440,450,4));
 const paintCrown=c=>{relief(c,crownF(),CL,(v,i)=>i===7?['#f7d57e','#dc9f38']:[ramp(CR,v),mix(ramp(CR,v),'dentin',.3)],{lift:5,ease:7,rim:1.1});c.globalCompositeOperation='multiply';const g=c.createRadialGradient(-60,-70,150,0,0,590);g.addColorStop(0,'rgba(255,250,238,1)');g.addColorStop(.55,'rgba(250,232,204,1)');g.addColorStop(1,'rgba(150,112,80,1)');c.fillStyle=g;c.fillRect(-500,-500,1000,1000);c.globalCompositeOperation='source-atop'};
 const whole=off(S.paper([crownOut],{color:'#4a2a16',to:'#3a2010',thick:12,plies:0,px:0,py:0,res:1.3,seed:11,paint:paintCrown}));
 const crownRing=off(S.paper([crownOut,G.ellipse(0,0,R)[0]],{color:'#4a2a16',thick:12,plies:0,rich:false,tex:.1,lit:.2,res:1.3,seed:11,paint:c=>{face(c,whole);c.globalCompositeOperation='source-atop';M.cut(c,G.add(G.ellipse(0,0,R+17),G.ellipse(0,0,R-2)),{color:'#f3cd74',to:'#b9761c',lift:5,rim:1.2,rough:.2,tex:.35,paint:q=>{M.foil(q,-R-20,-R-20,2*R+40,2*R+40,{a:.75,angle:-52});q.strokeStyle='rgba(98,54,8,.6)';q.lineWidth=1.6;for(let i=0;i<120;i++){const a=i/120*TAU;q.beginPath();q.moveTo((R+10)*Math.cos(a),(R+10)*Math.sin(a));q.lineTo((R+16)*Math.cos(a),(R+16)*Math.sin(a));q.stroke()}}})}}));
 // blades: everything outside a disc that swings round a pivot on the rim; each carries the tooth's own relief
 const spin=(p,o,a)=>{const c=Math.cos(a),s=Math.sin(a),x=p[0]-o[0],y=p[1]-o[1];return[o[0]+x*c-y*s,o[1]+x*s+y*c]},alpha=r=>2*Math.asin(clamp((R+6-r)/(2*RP))),A0=alpha(NINJA);
 const blades=[...Array(NB)].map((_,i)=>{const th=i/NB*TAU+.2,P=[RP*Math.cos(th),RP*Math.sin(th)],c0=spin([0,0],P,A0),D0=R+6,oc=G.ellipse(0,0,R+46,R+46,200)[0],n=oc.length,isO=p=>Math.hypot(p[0]-c0[0],p[1]-c0[1])>D0,cr=[];let st=0;for(let k=0;k<n;k++)if(isO(oc[k])&&!isO(oc[(k-1+n)%n])){st=k;break}for(let k=0;k<n&&isO(oc[(st+k)%n]);k++)cr.push(oc[(st+k)%n]);
  const ang=p=>Math.atan2(p[1]-c0[1],p[0]-c0[0]),e=ang(cr[cr.length-1]);let d=ang(cr[0])-e;while(d<0)d+=TAU;const md=e+d/2;if(Math.hypot(c0[0]+D0*Math.cos(md),c0[1]+D0*Math.sin(md))>R+46)d-=TAU;for(let k=1;k<60;k++){const q=e+d*k/60;cr.push([c0[0]+D0*Math.cos(q),c0[1]+D0*Math.sin(q)])}
  return{P,n:off(S.paper([cr],{color:'#ead0a0',to:'#d9b67c',thick:5,rim:2.1,rough:.3,plies:0,rich:false,tex:.1,lit:.2,res:1.3,seed:70+i,paint:c=>{face(c,whole);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(222,156,64,.34)';c.fillRect(-600,-600,1200,1200);const g=c.createRadialGradient(c0[0],c0[1],D0,c0[0],c0[1],D0+190);g.addColorStop(0,'rgba(255,240,206,.46)');g.addColorStop(.16,'rgba(255,226,170,.10)');g.addColorStop(1,'rgba(70,34,8,.52)');c.fillStyle=g;c.fillRect(-600,-600,1200,1200);for(const[w,k,q]of[[11,'rgba(96,52,12,.34)',7],[5,'#f3d9a2',0],[1.5,'rgba(255,252,236,.95)',-1.5]]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.arc(c0[0],c0[1],D0+q+3,0,7);c.stroke()}}}))}});
 // chamber floor: dark dentin with the fusion grooves, four orifices. MB2 lies a little mesial to the line from MB1 to the palatal canal
 const OR=[[-112,-108,19],[112,-84,18],[24,160,25],[-92,2,13]];
 const floorH=(x,y)=>{const d=Math.hypot(x,y);let h=.18+Math.pow(d/(R+20),3.2)*.95+n1((x+y)/60)*.02;for(const[a,b]of[[0,3],[3,2],[0,1],[1,2]]){const g=segD(x+n2(y/40)*6,y+n1(x/40)*6,OR[a],OR[b])[0];h-=.16*Math.exp(-((g/15)**2))}for(const[X,Y,q]of OR){const u=Math.hypot(x-X,y-Y);h-=.2*Math.exp(-((u/(q*1.9))**2))}return h};
 const floorN=off(S.paper(G.ellipse(0,0,R+34),{color:'#6d4420',to:'#55330f',thick:0,rim:0,plies:0,rich:false,res:1.3,seed:5,paint:c=>{const F=field(floorH,-R-40,-R-40,R+40,R+40,5),L=levels(-.06,1.05,12);relief(c,F,L,v=>{const k=ramp([[-.06,'#70441d'],[.14,'#946030'],[.3,'#b98146'],[.6,'#d3a468'],[1.05,'#ecd2a0']],v);return[k,mix(k,'#6d4420',.18)]},{lift:3.4,ease:4,rim:.8,sh:.5});for(const[X,Y,q]of OR)M.hole(c,G.blob(X,Y,q,q*.88,{seed:X+9,amp:.1}),{color:'#3a1a0c',to:'#1d0a05',depth:8,lip:'rgba(255,226,170,.6)'})}}));
 const glowSp=lazy(()=>{const a=createCanvas(256,256),c=a.getContext('2d'),g=c.createRadialGradient(128,128,0,128,128,128);for(const[o,k]of[[0,'rgba(255,244,196,1)'],[.16,'rgba(255,214,110,.92)'],[.42,'rgba(246,166,46,.42)'],[1,'rgba(226,120,20,0)']])g.addColorStop(o,k);c.fillStyle=g;c.fillRect(0,0,256,256);return a});
 const halo=(c,x,y,r,a)=>{if(a<=0)return;const A=c.globalAlpha;c.globalCompositeOperation='screen';c.globalAlpha=A*Math.min(1,a);c.drawImage(glowSp(),x-r,y-r,2*r,2*r);c.globalCompositeOperation='source-over';c.globalAlpha=A};
 // the moving assembly. r = opening radius, lit = light in the chamber, o0-o3 = light in each canal, warm = gold sweep over the kept dentin
 const RS=1.35*LO,HS=R+12,scr=[createCanvas(Math.ceil(2*HS*RS),Math.ceil(2*HS*RS)),createCanvas(Math.ceil(2*HS*RS),Math.ceil(2*HS*RS))];let irisKey=null;
 const irisImg=r=>{const key=r.toFixed(1);if(key===irisKey)return scr[1];irisKey=key;const al=alpha(r),m1=scr[1].getContext('2d'),c=scr[0].getContext('2d');m1.setTransform(1,0,0,1,0,0);m1.clearRect(0,0,scr[1].width,scr[1].height);m1.setTransform(RS,0,0,RS,HS*RS,HS*RS);
  for(let s=0;s<4;s++){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,scr[0].width,scr[0].height);const mA=s*Math.PI/2,q=al-A0,C=Math.cos(q),D0=Math.sin(q);
   const L=blades.map(b=>{const c1=spin([0,0],b.P,al),f=Math.atan2(-c1[1],-c1[0]);return{b,k:((f-mA+3*Math.PI)%TAU+TAU)%TAU}}).sort((a,b)=>a.k-b.k);
   for(const{b}of L){const m=b.n.bake(),[px,py]=b.P,set=(dx,dy)=>c.setTransform(RS*C,RS*D0,-RS*D0,RS*C,RS*(HS+px-(px*C-py*D0)+dx),RS*(HS+py-(px*D0+py*C)+dy));for(const[l,dx,dy,a]of[[0,3,5,.55],[1,8,13,.55]]){set(dx,dy);c.globalAlpha=a;const h=m.sh[l];c.drawImage(h.c,m.x-h.p,m.y-h.p,h.w,h.h)}c.globalAlpha=1;set(0,0);c.drawImage(m.face,m.x,m.y,m.w,m.h)}
   m1.save();m1.beginPath();const ex=-3*Math.cos(mA),ey=-3*Math.sin(mA);m1.moveTo(ex,ey);m1.arc(ex,ey,R+30,mA-.79,mA+.79);m1.closePath();m1.clip();m1.drawImage(scr[0],-HS,-HS,2*HS,2*HS);m1.restore()}return scr[1]};
 const drawTooth=(c,t,n,o={})=>{const g=k=>n.get(k,t),r=g('r'),lit=g('lit'),A=c.globalAlpha;
  cast(c,crownRing,[[2,20,34,.62],[1,7,12,.45]]);const open=g('thru')>.5;
  c.save();c.beginPath();c.arc(0,0,R+3,0,7);c.clip();const cam=S.cam.k.x?S.cam.get('x',t):0,fx=g('fx')-cam*.07,fy=g('fy');if(!open){c.save();c.translate(fx,fy);face(c,floorN);
  const dk=1-lit;if(dk>.01){c.globalAlpha=A*dk*.62;c.fillStyle='#120804';c.fillRect(-R-60,-R-60,2*R+120,2*R+120);c.globalAlpha=A}
  halo(c,0,0,R*1.15,lit*.34*(1-g('dull')));OR.forEach(([X,Y,q],i)=>{const v=g('o'+i);if(v>.01){halo(c,X,Y,q*4.6,v*.85);c.fillStyle=`rgba(255,236,170,${Math.min(1,v)*.95})`;c.beginPath();c.ellipse(X,Y,q*.8,q*.7,0,0,7);c.fill();halo(c,X,Y,q*2,v)}});c.restore()}if(o.floor)o.floor(c,t,fx,fy);
  if(r<R+4){const I=irisImg(r);if(!open){c.save();c.beginPath();c.arc(0,0,r+8,0,7);c.clip();const q=c.createRadialGradient(r*.16,r*.24,r*.35,r*.10,r*.16,r*1.12);q.addColorStop(0,'rgba(30,10,2,0)');q.addColorStop(.6,'rgba(40,14,3,.18)');q.addColorStop(1,'rgba(38,12,2,.9)');c.fillStyle=q;c.fillRect(-r-9,-r-9,2*r+18,2*r+18);if(g('dull')>0)OR.forEach(([X,Y,q],i)=>{const v=clamp((g('o'+i)-.5)*2)*g('dull');halo(c,X+fx,Y+fy,q*4.2,v*[.95,.45,.35,.6][i]);halo(c,X+fx,Y+fy,q*1.7,v)});c.restore()}if(lit>0&&!open){const u=clamp((130-r)/70)*lit;if(u>0){halo(c,r*.1,r*.14,r*1.25,u);halo(c,r*.08,r*.1,r*.8,u)}}c.drawImage(I,-HS,-HS,2*HS,2*HS)}
  // light that comes up through the opening and catches the blades
  if(lit>0&&!open){halo(c,0,0,r+150,lit*.34*(1-g('dull')));const ry=g('rays');if(ry>.01){c.save();c.globalCompositeOperation='screen';c.beginPath();c.rect(-600,-600,1200,1200);c.arc(0,0,r-1,TAU,0,true);c.clip();for(let i=0;i<16;i++){const a=i/16*TAU+t*.09+Math.sin(i*2.3)*.16,L=(200+90*Math.sin(i*1.7+t*.6))*(.75+.25*ry),w=.045+.03*Math.sin(i*3.1),q=c.createRadialGradient(0,0,r,0,0,L);q.addColorStop(0,`rgba(255,214,116,${.34*ry})`);q.addColorStop(1,'rgba(255,180,60,0)');c.fillStyle=q;c.beginPath();c.moveTo(0,0);c.lineTo(L*Math.cos(a-w),L*Math.sin(a-w));c.lineTo(L*Math.cos(a+w),L*Math.sin(a+w));c.fill()}c.restore()}const w=g('warm');if(w>.002){c.save();c.beginPath();c.arc(0,0,R+3,0,7);c.arc(0,0,Math.max(1,r),TAU,0,true);c.clip();c.globalCompositeOperation='overlay';const q=lerp(r*.6,R*1.5,Math.min(1,w)),gr=c.createRadialGradient(0,0,Math.max(0,q-150),0,0,q+40);gr.addColorStop(0,`rgba(240,158,38,${g('hold')*.6})`);gr.addColorStop(.75,`rgba(255,186,58,${w<1?.9:g('hold')*.6})`);gr.addColorStop(1,'rgba(255,186,58,0)');c.fillStyle=gr;c.fillRect(-R-9,-R-9,2*R+18,2*R+18);c.restore()}}
  c.restore();if(o.tool)o.tool(c,t);
  cast(c,crownRing,[]);c.save();c.beginPath();c.arc(0,0,R,0,7);c.clip();const m=crownRing.bake();for(const[l,dx,dy,a]of[[0,3,5,.6],[1,9,14,.6]]){const h=m.sh[l];c.globalAlpha=A*a;c.drawImage(h.c,m.x-h.p+dx,m.y-h.p+dy,h.w,h.h)}c.restore();c.globalAlpha=A;face(c,crownRing);const ve=g('veil');if(ve>0){c.save();c.beginPath();crownOut.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.clip();c.beginPath();c.rect(-520,-520,1040,1040);c.arc(0,0,r-1,TAU,0,true);c.clip();const q=c.createRadialGradient(0,0,r,0,0,r+90);q.addColorStop(0,`rgba(16,10,14,${.35*ve})`);q.addColorStop(.35,`rgba(8,8,20,${.80*ve})`);q.addColorStop(1,`rgba(5,8,20,${.93*ve})`);c.fillStyle=q;c.fillRect(-520,-520,1040,1040);c.restore()}};

 // rubber dam: stretched blue sheet, folds running away from the tooth, neighbours pushing up from below
 const damH=(x,y)=>{const e=inside(crownOut,x,y)?0:lineD(x,y,crownThin,true),a=Math.atan2(y,x);let h=.86*Math.exp(-e/64);for(const[X,Y,W0,H0,k]of[[-760,-10,240,330,.62],[790,30,250,400,.66]]){const u=Math.hypot((x-X)/W0,(y-Y)/H0);h=Math.max(h,k*(1.18-Math.pow(u,2.3)*.72)-.1)}
  for(const[an,w,k]of[[-148,17,.34],[-116,15,.26],[-92,13,.2],[-60,16,.30],[-33,17,.34],[34,17,.34],[63,14,.24],[91,13,.2],[118,15,.28],[149,17,.34],[176,13,.2],[-3,13,.2]]){const q=rad(an),px=Math.abs(-Math.sin(q)*x+Math.cos(q)*y+n1((x+y)/130+an)*16),al=Math.cos(q)*x+Math.sin(q)*y;if(al>0)h+=k*Math.exp(-((px/(w+al*.03))**2))*Math.exp(-e/330)*Math.min(1,e/34)}
  return h+n2(x/210)*.03+n1(y/190)*.03};
 const damN=lazy(()=>S.paper(G.add(G.rect(-690,-560,1460,1130),[crownOut.map(([x,y])=>[x*.9,y*.9])]),{color:'#16305e',to:'#0f2347',lift:20,thick:4,plies:0,px:0,py:0,res:.9,seed:21,z:-60,paint:c=>{relief(c,field(damH,-700,-570,780,580,8),levels(.06,.86,11),v=>{const k=ramp([[.06,'#1b3a6e'],[.3,'#27518f'],[.55,'#3a6db5'],[.86,'#74a4de']],v);return[k,mix(k,'#12264a',.32)]},{lift:5.5,ease:5,rim:.42,sh:.62,tex:.5});M.lines(c,[-1,1].flatMap(s=>[...Array(12)].map((_,i)=>{const a=rad(s*(24+i*12)),e=[Math.cos(a)*RX*1.06,Math.sin(a)*RY*1.06];return[e,[e[0]*1.16,e[1]*1.14],[e[0]*1.36,e[1]*1.3]]})),{color:'#dcebff',w:1.6,a:.22,taper:true})}}));

 // clamp: the steel bow passes in front of the tooth and carries the three opening sizes
 const BOW=a=>[70+478*Math.cos(a),556*Math.sin(a)],STOP=[-31,0,31];
 const bow=lazy(()=>S.paper(G.strip([...Array(41)].map((_,i)=>BOW(rad(-78+i*3.9))),74),{color:'steel',to:'#7d93ad',lift:34,thick:9,plies:0,px:0,py:0,z:40,seed:31,rich:false,paint:c=>{const P=[...Array(41)].map((_,i)=>BOW(rad(-78+i*3.9)));M.foil(c,150,-600,480,1200,{a:.62,angle:-62});M.cut(c,G.strip(P,50),{color:'#dfe7ee',to:'#92a6bd',lift:4,rim:1.4,tex:.5});M.foil(c,150,-600,480,1200,{a:.4,angle:-40});M.hole(c,G.strip(P.slice(6,35),14),{color:'#53657d',to:'#35455c',depth:5});
  M.lines(c,[...Array(37)].map((_,i)=>{const a=rad(-54+i*3),q=BOW(a),u=[Math.cos(a),Math.sin(a)],l=i%6===0?14:8;return[[q[0]+u[0]*(24-l),q[1]+u[1]*(24-l)],[q[0]+u[0]*24,q[1]+u[1]*24]]}),{color:'#26364e',w:2.4,emboss:.7});
  STOP.forEach((d,i)=>{const[x,y]=BOW(rad(d));M.cut(c,G.ellipse(x,y,33),{color:'#1a2b4c',to:'#0f1b33',lift:7,rim:1.3});M.cut(c,G.tf([crownOut],{x,y,s:.052}),{color:'enamel',to:'#e2cfa8',lift:3,rim:.6,tex:.3});M.hole(c,G.ellipse(x,y,[4,9.5,14.5][i]),{color:'#8a5418',to:'#5d340c',depth:3})})}}));
 const knobSp=off(S.paper(G.add(G.ellipse(0,0,50),G.ellipse(0,0,31)),{color:'gold',to:'#c98a22',thick:8,plies:0,rich:false,seed:33,rim:1.4,paint:c=>{M.foil(c,-60,-60,120,120,{a:.7,angle:-50});c.strokeStyle='rgba(110,64,10,.7)';c.lineWidth=3;for(let i=0;i<40;i++){const a=i/40*TAU;c.beginPath();c.moveTo(43*Math.cos(a),43*Math.sin(a));c.lineTo(50*Math.cos(a),50*Math.sin(a));c.stroke()}c.strokeStyle='rgba(255,250,220,.8)';c.lineWidth=2;c.beginPath();c.arc(0,0,35,0,7);c.stroke()}}));

 const H=S.group({x:490,y:990,s:.93,z:0,order:20}),dam=damN();
 let heroFloor=null,heroTool=null,heroOver=null;const tooth=S.dyn((c,t,n)=>{drawTooth(c,t,n,{floor:heroFloor,tool:heroTool});if(heroOver)heroOver(c,t)},{z:0});
 const bowN=bow(),knob=S.dyn((c,t,n)=>{const a=rad(lerp(STOP[0],STOP[2],n.get('k',t))),[x,y]=BOW(a);c.translate(x,y);cast(c,knobSp,[[1,7,11,.6],[0,2,4,.5]]);face(c,knobSp)},{z:46});
 tooth.set(-1,{r:150,lit:1,o0:1,o1:1,o2:1,o3:1});knob.set(-1,{k:1});
 H.add(dam,tooth,bowN,knob);
 const iris=(t,r,d=.5,e='io')=>{tooth.to(t,{r},d,e);return tooth};

 // ---- b1: snaps shut on "Ninja"; the kept dentin glows; the dashed line stops short of "teeth" ----
 const quest=(o={})=>S.paper(G.ellipse(0,0,46),{color:'gold',to:'#d08f22',lift:14,thick:4,plies:0,px:0,py:0,...o,paint:c=>{c.strokeStyle='rgba(120,70,10,.55)';c.lineWidth=3;c.beginPath();c.arc(0,0,37,0,7);c.stroke();c.fillStyle='#141b2c';c.font=font(66,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('?',0,23)}});
 const crackPts=[[-376,52],[-330,88],[-286,72],[-236,112],[-176,98],[-122,134],[-58,116],[2,148],[62,124],[118,142],[176,120],[206,130]],unknown=dashed(crackPts,{w:12,on:31,gap:19,z:6}),q1=quest({x:246,y:122,z:8});H.add(unknown,q1);
 {const n=at('b1','Ninja'),d=at('b1','dentin.'),nb=at('b1','Nobody'),te=at('b1','teeth.'),e=B.b2.t0;
  tooth.set(-1,{r:214,lit:.9,rays:0,warm:0,hold:0,o0:1.15,o1:1.15,o2:1.15,o3:1.15,dull:.85,fx:5,fy:-9}).to(0,{r:203},n+.02,'sine').to(n+.12,{dull:0,lit:1},.28,'in');
  iris(n+.06,NINJA,.40,'in');knob.set(-1,{k:1}).to(n+.02,{k:0},.46,'back');S.sfx(n+.42,'snip',.9);S.sfx(n+.05,'slide',.5);
  tooth.to(n+.44,{rays:1},.5,'out').to(n+.44,{lit:1.25},.12,'out').to(n+.6,{lit:1},.5,'out');
  tooth.to(d-.1,{warm:1.2,hold:1},.75,'sine').to(nb,{hold:.45},.8,'sine');S.sfx(d,'whoosh',.35);
  unknown.set(-1,{v:0}).to(nb,{v:1},te-nb,'sine');for(let i=0;i<5;i++)S.sfx(nb+i*(te-nb)/5,'tick',.35);
  q1.from(te-.04,{s:.2,rot:-40},.42,'back').sfx(te,'pop',.7);
  S.cam.set(-1,{x:0,y:0,z:0,s:1}).to(0,{z:46,x:6},n+1.4,'sine').to(nb-.1,{z:84,x:16,y:8},te-nb+.7,'sine')}

 // ---------- shared tools for the sets ----------
 const walk=pts=>{const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const T=L[L.length-1];return u=>{const d=clamp(u)*T;let i=1;while(i<L.length-1&&L[i]<d)i++;const k=clamp((d-L[i-1])/((L[i]-L[i-1])||1)),a=pts[i-1],b=pts[i];return[lerp(a[0],b[0],k),lerp(a[1],b[1],k),Math.atan2(b[1]-a[1],b[0]-a[0])]}};
 // numerals cut into the sheet below them: dark floor, shadow of the upper edge, bright lower lip
 const carved={};const carve=(c,str,x,y,size,o={})=>{const key=str+size+(o.color||''),k=1.2*LO;let q=carved[key];if(!q){const w=measure(str,size,700,-.03*size)+40,h=size*1.2,a=createCanvas(Math.ceil(w*k),Math.ceil(h*k)),g=a.getContext('2d'),put=(X,dx,dy)=>{X.font=font(size,700);X.textBaseline='alphabetic';let u=20;for(const ch of str){X.fillText(ch,u+dx,size*.92+dy);u+=measure(ch,size,700)-.03*size}};g.scale(k,k);const gr=g.createLinearGradient(0,0,w*.3,h);gr.addColorStop(0,o.color||'#5a2f12');gr.addColorStop(1,o.to||'#8a4f1e');g.fillStyle=gr;put(g,0,0);
   const m=createCanvas(a.width,a.height),z=m.getContext('2d');z.fillStyle='#000';z.fillRect(0,0,m.width,m.height);z.globalCompositeOperation='destination-out';z.scale(k,k);put(z,0,0);g.globalCompositeOperation='source-atop';g.setTransform(1,0,0,1,0,0);g.shadowColor='rgba(16,4,0,.9)';g.shadowBlur=size*.055*k;g.shadowOffsetX=size*.03*k;g.shadowOffsetY=size*.05*k;g.drawImage(m,0,0);
   const l=createCanvas(a.width,a.height),e=l.getContext('2d');e.scale(k,k);e.fillStyle=o.lip||'rgba(255,250,228,.95)';put(e,size*.012+1,size*.018+1.4);q=carved[key]={a,l,w,h}}
  c.drawImage(q.l,x-q.w/2,y-q.h/2,q.w,q.h);c.drawImage(q.a,x-q.w/2,y-q.h/2,q.w,q.h);return q.w};
 // paper label printed small, reused in several sets
 const label=(t,o={})=>S.tag(t,{size:40,color:'navy',ink:'enamel',lift:12,r:12,...o});
 // round steel cutter seen from the end, six curled flutes
 const cutter=(r,sd)=>off(S.paper([[...Array(120)].map((_,i)=>{const a=i/120*TAU,u=((i/120*6)%1);return[(r*(.80+.2*Math.pow(u,.6)))*Math.cos(a),(r*(.80+.2*Math.pow(u,.6)))*Math.sin(a)]})],{color:'#e2e9ef',to:'#8296ae',thick:6,plies:0,rich:false,rough:.2,seed:sd,paint:c=>{M.foil(c,-r,-r,2*r,2*r,{a:.7,angle:-40});for(let i=0;i<6;i++){const p=[];for(let k=0;k<=12;k++){const u=k/12,a=i/6*TAU+u*.95;p.push([r*u*.98*Math.cos(a),r*u*.98*Math.sin(a)])}M.lines(c,[p],{color:'#34465e',w:Math.max(2,r*.09),emboss:.9})}M.cut(c,G.ellipse(0,0,r*.3),{color:'gold',to:'#b9761c',lift:3})}}));
 const softTool=(shape,o)=>blurred(S.paper(shape,{color:'#10182b',to:'#070c18',plies:0,rich:false,px:0,py:0,seed:o.seed||91,paint:c=>{const b=G.bbox(shape);M.foil(c,b.x,b.y,b.w,b.h,{a:.16,angle:o.ang||-20})}}),o.blur||9,o);
 const FAR=S.paper(G.rect(-60,440,1200,1040),{color:'#0c1326',to:'#16233f',z:-140,plies:0,rich:false,rough:0,rim:0,shadow:0,seed:3});FAR.set(-1,{a:0});
 // radius of a star-shaped outline at any angle
 const polar=p=>{const q=p.map(([x,y])=>[Math.atan2(y,x),Math.hypot(x,y)]).sort((a,b)=>a[0]-b[0]);return a=>{a=((a+Math.PI)%TAU+TAU)%TAU-Math.PI;let i=q.findIndex(e=>e[0]>=a);if(i<0)i=0;const b=q[i],c=q[(i+q.length-1)%q.length],d=((b[0]-c[0])+TAU)%TAU||1e-6;return lerp(c[1],b[1],clamp((((a-c[0])+TAU)%TAU)/d))}};
 // let a picture follow a formula for a while (long zooms that several groups share); call it after the keyframes are written
 const link=(n,fn)=>{const g=n.get.bind(n);n.get=(p,t)=>{const v=fn(t);return v&&v[p]!==undefined?v[p]:g(p,t)};return n};
 const MS=.095;
 // the teeth: three little relief crowns, turned and shuffled
 const shp=[[1,1],[.94,1],[1,.95]],mini=lazy(()=>shp.map(([a,b],k)=>off(S.paper([crownOut.map(([x,y])=>[x*MS*a,y*MS*b])],{color:'#f4ead4',to:'#d3b27a',thick:4,lift:9,plies:0,rich:false,rough:.3,px:0,py:0,res:2.8,seed:150+k,rim:1.2,paint:c=>{c.save();c.scale(MS*a,MS*b);relief(c,crownF(),[.2,.38,.54,.70,.86],(v,i)=>['#a9763c','#d8b67c','#efdfbf','#faf3e4','#ffffff'][i],{lift:22,rim:0,ease:4,rough:0,tex:0,sh:.6});c.restore()}}))));
 // chamber floor in miniature: wall, floor, the dark fusion lines between the canals, and MB2 as a point of light only when it is found
 const pit=(c,rr,lt)=>{const R1=rr*MS*(rr<80?1.3:1),u=clamp((rr-80)/70),q=rr/TRAD*1.04*MS;c.fillStyle='#241005';c.beginPath();c.arc(-.4,-.6,R1+1.5,0,7);c.fill();
   const g=c.createRadialGradient(R1*.25,R1*.35,R1*.1,0,0,R1);g.addColorStop(0,'#8d5a2b');g.addColorStop(.6,'#6f431d');g.addColorStop(1,'#33190a');c.fillStyle=g;c.beginPath();c.arc(0,0,R1,0,7);c.fill();c.save();c.clip();
   if(u>0){c.globalAlpha*=u;c.fillStyle='#b27b42';c.beginPath();c.moveTo(-150*q,-150*q);c.quadraticCurveTo(0,-175*q,150*q,-120*q);c.quadraticCurveTo(140*q,60*q,48*q,196*q);c.quadraticCurveTo(-10*q,215*q,-36*q,180*q);c.quadraticCurveTo(-150*q,60*q,-150*q,-150*q);c.fill();c.strokeStyle='#3c1c0a';c.lineWidth=2.3;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(OR[1][0]*q,OR[1][1]*q);c.lineTo(OR[0][0]*q,OR[0][1]*q);c.lineTo(OR[3][0]*q,OR[3][1]*q);c.lineTo(OR[2][0]*q,OR[2][1]*q);c.stroke();c.lineWidth=1.3;c.beginPath();c.moveTo(OR[1][0]*q,OR[1][1]*q);c.lineTo(OR[2][0]*q,OR[2][1]*q);c.stroke();c.fillStyle='#1c0a03';for(const[k,z]of[[0,2.5],[1,2.3],[2,3]]){c.beginPath();c.ellipse(OR[k][0]*q,OR[k][1]*q,z,z*.86,.5,0,7);c.fill()}c.globalAlpha/=u}
   if(lt>0){const a=u>0?OR[3][0]*q*1.05:0,b=u>0?OR[3][1]*q:0;halo(c,a,b,lerp(20,30,u),.95*lt);halo(c,a,b,13,lt);c.fillStyle=`rgba(255,252,226,${lt})`;c.beginPath();c.arc(a,b,lerp(4,4.6,u),0,7);c.fill()}
   c.restore();c.strokeStyle='rgba(255,240,200,.7)';c.lineWidth=1.2;c.beginPath();c.arc(.5,.7,R1+1,.1,1.9);c.stroke()};
 // a cavity cut as a canyon: each step down is one more sheet, darker and further in
 const sunk=(c,shape,o={})=>{const n=o.n||6,d=o.d||9,from=o.from||'#a56f3c',mid=o.mid||'#6b3d1d',deep=o.deep||'#1c0b06';for(let k=o.skip||0;k<n;k++){const u=k/(n-1),s=k?G.offset([shape],-k*d).filter(p=>p.length>8&&G.bbox([p]).w>6).map(p=>smoothP(p,2)):[shape];if(!s.length)break;const q=u<.5?mix(from,mid,u*2):mix(mid,deep,(u-.5)*2);M.hole(c,s,{color:q,to:mix(q,'#120603',.35),depth:k?5:12,rough:.6,sh:.55,lip:`rgba(255,232,192,${.8-.5*u})`,tex:.5})}};
 // splinters: thin shards that fly from a point and fall. T = seconds since the break
 const shardSet=(n,sd,big=19)=>[...Array(n)].map((_,i)=>{const q=rng(sd+i),a=q()*TAU,m=4+Math.floor(q()*3),s=4+q()*q()*big,el=.3+q()*.5;return{p:[...Array(m)].map((_,k)=>{const b=(k+q()*.75)/m*TAU,r=.55+q()*.6;return[s*Math.cos(b)*r,s*Math.sin(b)*r*el]}),a,v:240+q()*420,w:(q()-.5)*900,d:q(),c:mix('#fff7e6','#c08a4c',q())}});
 const flyShards=(c,set,x,y,T,o={})=>{for(const k of set){const u=T-k.d*(o.spread||0);if(u<0||u>(o.life||.8))continue;c.save();c.translate(x+Math.cos(k.a)*k.v*u*(o.k||1)+(o.vx||0)*u,y+Math.sin(k.a)*k.v*u*(o.k||1)+(o.vy??-150)*u+(o.g||620)*u*u);c.rotate(rad(k.w*u));const A=c.globalAlpha;c.globalAlpha=A*clamp(((o.life||.8)-u)/.25);c.fillStyle='rgba(20,6,0,.4)';c.beginPath();k.p.forEach(([X,Y])=>c.lineTo(X+4,Y+7));c.fill();c.fillStyle=k.c;c.beginPath();k.p.forEach(([X,Y])=>c.lineTo(X,Y));c.fill();c.strokeStyle='rgba(255,250,230,.75)';c.lineWidth=1.4;c.stroke();c.restore()}};
 // polished steel ball: six cut rings that follow the light, a window in the highlight, the warm tooth mirrored below
 const steelBall=(r,sd)=>off(S.paper(G.ellipse(0,0,r),{color:'#8294ab',to:'#26344e',thick:0,plies:0,rich:false,rough:0,seed:sd,rim:.6,res:1.3,paint:c=>{const g=c.createRadialGradient(-r*.34,-r*.40,r*.04,-r*.10,-r*.12,r*1.16);for(const[o,k]of[[0,'#ffffff'],[.14,'#e9f0f6'],[.34,'#b4c3d3'],[.58,'#6d819b'],[.80,'#33435e'],[1,'#141d33']])g.addColorStop(o,k);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);
   for(let i=5;i>0;i--){const u=i/6,q=r*u;M.cut(c,G.ellipse(-r*.32*(1-u),-r*.38*(1-u),q),{color:mix('#f7fafc','#4c5f7a',Math.pow(u,1.15)),to:mix('#cfdbe6','#1f2c45',Math.pow(u,.9)),lift:2.2,rim:.8,rough:0,sh:.4,tex:.3,a:.62})}
   M.foil(c,-r,-r,2*r,2*r,{a:.20,angle:-38});c.save();c.beginPath();c.arc(0,0,r*.95,0,7);c.arc(-r*.10,-r*.16,r*.90,TAU,0,true);c.clip();const w=c.createLinearGradient(0,r*.1,0,r);w.addColorStop(0,'rgba(255,206,130,0)');w.addColorStop(.6,'rgba(255,206,130,.55)');w.addColorStop(1,'rgba(255,232,190,.75)');c.fillStyle=w;c.fillRect(-r,0,2*r,r);c.restore();
   c.fillStyle='rgba(255,255,255,.96)';c.beginPath();c.ellipse(-r*.38,-r*.45,r*.15,r*.092,-.7,0,7);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-r*.16,-r*.60,r*.06,r*.035,-.4,0,7);c.fill()}}));
 // the untouched pulp outline as the first step down (warm), its canals running off into the dark
 const chamber0=(c,shape,y0,y1,from='#a56f3c')=>{M.hole(c,[shape],{color:from,to:mix(from,'#120603',.35),depth:11,rough:.6,sh:.55,lip:'rgba(255,232,192,.8)',tex:.5});c.save();poly(c,shape);c.clip();const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(38,16,8,0)');g.addColorStop(1,'rgba(38,16,8,.92)');c.fillStyle=g;c.fillRect(-900,y0,1800,2000);c.restore()};

 // ================= b2: the crown lifts off; the neck of the tooth in cross-section, one half per access =================
 if(on('neck')){
  const T0=B.b2.t0,EN=B.b3.t0,OUT=cv([[-.93,-.50],[-.84,-.84],[-.47,-.99],[-.1,-.93],[.24,-.97],[.62,-.88],[.85,-.55],[.88,-.12],[.90,.24],[.86,.60],[.62,.90],[.22,1.01],[-.2,1.02],[-.58,.90],[-.84,.60],[-.87,.2],[-.85,-.12]].map(([a,b])=>[a*462,b*418]),true);
  const rO=polar(OUT),rI=a=>.5*146+.5*.40*rO(a),ring=t=>[...Array(240)].map((_,i)=>{const a=i/240*TAU,r=lerp(rI(a),rO(a),t);return[r*Math.cos(a),r*Math.sin(a)]});
  // the trial measured wall THICKNESS: the new hole stands 10.3% and 27.7% of the way from the old hole to the outer edge, everywhere
  const tN=.103,tT=.277;
  const N=S.group({x:540,y:925,z:0,order:0}),r=rng(12);
  const gumH=(x,y)=>{const a=Math.atan2(y,x),e=Math.hypot(x,y)-rO(a);let h=.30+.62*Math.exp(-(((e-30)/52)**2))+.18*Math.exp(-Math.abs(e)/220);const u=Math.abs(Math.cos(a));h+=.16*Math.pow(u,6)*Math.exp(-(((e-120)/90)**2));return h+n1(x/70+y/90)*.05+n2((x-y)/50)*.03};
  const gumF=lazy(()=>field(gumH,-660,-520,660,560,8));
  const plate=c=>{relief(c,gumF(),levels(.2,1.02,10),v=>{const k=ramp([[.2,'#7a2733'],[.45,'#a8434f'],[.7,'#cf7280'],[1.02,'#f0b2b0']],v);return[k,mix(k,'#7a2733',.25)]},{lift:5,ease:5,rim:.6,sh:.5});
   for(let i=0;i<520;i++){const x=r()*1300-650,y=r()*1060-510;c.fillStyle='rgba(120,30,42,.22)';c.beginPath();c.ellipse(x,y,2.6,2,0,0,7);c.fill();c.fillStyle='rgba(255,224,216,.3)';c.beginPath();c.ellipse(x+1.2,y+1.6,2,1.4,0,0,7);c.fill()}
   c.fillStyle='#2a0f12';c.beginPath();G.offset([OUT],13)[0].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.fill();
   M.cut(c,[OUT],{color:'#f6ecd6',to:'#e4cd9f',lift:9,rim:1.3});
   // dentin laid down in rings, stepping down to the chamber
   const L=[.93,.86,.78,.70,.62,.54,.46,.385,.31,.235,.165,.095];L.forEach((t,i)=>{const k=mix('#f0d9ac','#c08a4c',i/(L.length-1)*.86);M.hole(c,[ring(t)],{color:k,to:mix(k,'#8a5626',.2),depth:4.5,rough:.7,sh:.55,lip:'rgba(255,246,220,.6)',tex:.45})});
   const tub=[];for(let i=0;i<300;i++){const a=i/300*TAU,p=[];for(let k=0;k<=9;k++){const t=.05+k/9*.86,A=a+.055*Math.sin(t*5.2)+(r()-.5)*.004,q=lerp(rI(A),rO(A),t);p.push([q*Math.cos(A),q*Math.sin(A)])}tub.push(p)}M.lines(c,tub,{color:'#7a4a1c',w:1.1,a:.24});M.lines(c,tub.map(p=>p.map(([x,y])=>[x+1.2,y+1.5])),{color:'#fff4d6',w:1,a:.26})};
  // the chamber floor far below, seen through the hole
  const pit=S.dyn((c,t,n)=>{const g=c.createRadialGradient(0,0,40,0,0,330);g.addColorStop(0,'#5c3212');g.addColorStop(1,'#170a04');c.fillStyle=g;c.beginPath();c.arc(0,0,330,0,7);c.fill();c.save();c.beginPath();c.arc(0,0,318,0,7);c.clip();c.scale(.92,.92);face(c,floorN);OR.forEach(([x,y,q])=>{});c.restore();const v=c.createRadialGradient(24,34,40,0,0,250);v.addColorStop(0,'rgba(20,6,0,.12)');v.addColorStop(.6,'rgba(16,5,0,.42)');v.addColorStop(1,'rgba(10,3,0,.9)');c.fillStyle=v;c.beginPath();c.arc(0,0,330,0,7);c.fill();OR.forEach(([x,y,q],i)=>{x*=.92;y*=.92;const b=.85+.15*Math.sin(t*2+i*1.7);halo(c,x,y,q*4.4,.8*b);c.fillStyle='rgba(255,238,180,.95)';c.beginPath();c.ellipse(x,y,q*.72,q*.62,0,0,7);c.fill();halo(c,x,y,q*1.9,b)})},{z:-110});
  const bed=S.paper(G.rect(-90,-540,180,1140),{color:'#0e0503',to:'#0a0302',z:-116,lift:0,shadow:0,thick:0,rim:0,plies:0,rich:false,rough:0,seed:39});N.add(bed,pit);
  const arcH=(t,sd)=>[...Array(121)].map((_,i)=>{const a=-Math.PI/2+sd*(i/120)*Math.PI,r=lerp(rI(a),rO(a),t);return[i===0||i===120?0:r*Math.cos(a),r*Math.sin(a)]});
  const mk=(sd,tf,f,name,cr)=>{const g=S.group({z:0}),pl=S.paper([[[0,-520],[sd*700,-520],[sd*700,570],[0,570],...arcH(0,sd).reverse()]],{color:'#7a2733',lift:30,thick:9,plies:0,rich:false,rough:.7,px:0,py:0,res:1,seed:40+sd,paint:plate});
   const path=[...Array(61)].map((_,i)=>{const a=-Math.PI/2+sd*(i/60)*Math.PI,q=lerp(rI(a),rO(a),tf/2);return[q*Math.cos(a),q*Math.sin(a)]}),wd=(rO(0)-rI(0))*tf;
   const band=S.paper([[...arcH(tf,sd),...arcH(0,sd).reverse()]],{color:'#a56f3c',to:'#7a4a24',lift:0,shadow:0,thick:0,rim:0,plies:0,rich:false,rough:.3,px:0,py:0,res:1.3,seed:50+sd,along:path,alongW:wd*2+60,paint:c=>{const m=Math.max(3,Math.round(tf/.036));for(let i=0;i<=m;i++){const u=i/m,k=u<.5?mix('#bd7f42','#84491f',u*2):mix('#84491f','#331409',(u-.5)*2);M.hole(c,[ring(tf*(1-u*.94))],{color:k,to:mix(k,'#1a0803',.25),depth:i?3.6:11,rough:.6,sh:i?.42:.6,lip:`rgba(255,226,176,${i?.58-.42*u:.98})`,tex:.4})}}});
   // what is left of the wall, lit from within once the cutters are done
   const kept=S.dyn((c,t,n)=>{const v=n.get('v',t);if(v<=0)return;c.save();c.beginPath();[...arcH(1,sd),...arcH(tf,sd).reverse()].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();c.globalCompositeOperation='overlay';const q=c.createRadialGradient(0,0,120,0,0,480);q.addColorStop(0,`rgba(255,150,26,${.72*v})`);q.addColorStop(.7,`rgba(255,168,48,${.46*v})`);q.addColorStop(1,`rgba(255,190,96,${.20*v})`);c.fillStyle=q;c.fillRect(sd<0?-700:0,-540,700,1120);c.restore();c.save();c.globalCompositeOperation='screen';c.globalAlpha*=v;c.lineWidth=5;c.strokeStyle='rgba(255,206,104,.75)';c.beginPath();arcH(tf,sd).slice(1,-1).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore()},{});kept.set(-1,{v:0});
   const cs=cutter(cr,60+sd),W0=walk([...Array(61)].map((_,i)=>{const a=-Math.PI/2+sd*(i/60)*Math.PI,q=lerp(rI(a),rO(a),tf)-cr;return[q*Math.cos(a),q*Math.sin(a)]})),bur=S.dyn((c,t,n)=>{const p=n.get('p',t);const[x,y,a]=W0(p);
     // curls of dentin thrown off by the cutter
     if(p>0&&p<1)for(let i=0;i<8;i++){const u=((t*1.7+i*.37)%1),A=a-Math.PI/2*sd+(i-3.5)*.42,d=cr*.9+u*(150-i%3*30),k=(1-u)*.9+.15,X=x+Math.cos(A)*d,Y=y+Math.sin(A)*d+u*u*60,q=[];for(let j=0;j<=16;j++){const f=j/16,B=A+u*6+f*7.2,R1=(4+12*f)*k;q.push([X+Math.cos(B)*R1,Y+Math.sin(B)*R1])}c.globalAlpha=Math.min(1,(1-u)*2.4);M.lines(c,[q.map(([m,o])=>[m+3,o+5])],{color:'rgba(30,12,2,.45)',w:6*k,taper:.5});M.lines(c,[q],{color:i%2?'#e8b549':'#f2dcae',w:6.5*k,taper:.5});M.lines(c,[q.map(([m,o])=>[m-1,o-1.4])],{color:'rgba(255,250,226,.8)',w:1.6*k})}c.globalAlpha=n.get('a',t);
     c.translate(x,y);c.save();cast(c,cs,[[1,8,13,.6],[0,3,4,.6]]);c.rotate(t*9*sd);face(c,cs);c.restore()},{z:26});bur.set(-1,{p:0});
   const num=S.dyn((c,t,n)=>{const v=Math.round(n.get('v',t));if(v>0)carve(c,'\u2212'+v+'%',sd*178,307,124)},{z:1});num.set(-1,{v:0});
   const tg=label(name,{x:sd*(sd<0?322:338),y:-64,size:40,z:12});
   g.add(pl,kept,band,num,bur,tg);N.add(g);return{g,pl,band,bur,num,tg,sd,f,kept}};
  const L=mk(-1,tN,10,'Ninja',27),R0=mk(1,tT,28,'Traditional',52);
  N.set(-1,{a:0}).set(T0-.05,{a:1});N.t1=EN+.75;
  // lid off: a gold cut runs round the neck, then the whole crown goes up and out behind the header
  const lid=S.dyn((c,t,n)=>{const v=n.get('v',t);if(v<=0)return;const p=crownOut.slice(0,Math.max(2,Math.round(crownOut.length*Math.min(1,v))));c.lineJoin=c.lineCap='round';for(const[w,k]of[[22,'rgba(255,190,70,.30)'],[11,'rgba(255,214,110,.8)'],[4,'#fffbe6']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}},{z:2});lid.set(-1,{v:0}).to(T0-.22,{v:1},.42,'io').to(T0+.3,{v:0},.01);H.add(lid);S.sfx(T0-.2,'slide',.6);
  H.to(T0+.16,{y:-560,s:1.32,rot:-9},.62,'in').set(T0+.80,{a:0});S.sfx(T0+.2,'whoosh',.8);
  S.cam.to(T0-.1,{x:0,y:0,z:-30},.7,'io').to(T0+.9,{z:60},at('b2','kept')-T0-.9,'sine');
  const k=at('b2','kept'),nk=at('b2','neck.'),pl=at('b2','pilot'),ti=at('b2','tiny');
  N.set(-1,{s:.9}).to(T0+.1,{s:1},.9,'out');
  L.tg.from(ti-.05,{x:'-=260',a:0},.45,'back').sfx(ti,'tap',.5);R0.tg.from(at('b2','trial,')-.05,{x:'+=260',a:0},.45,'back').sfx(at('b2','trial,'),'tap',.5);
  L.g.to(pl,{x:-9},.4,'back');R0.g.to(pl,{x:9},.4,'back');S.sfx(pl,'snip',.8);
  const d=nk-k-.2;for(const h of[L,R0]){h.band.set(-1,{reveal:0}).to(k,{reveal:1},d,'sine');h.bur.from(k-.5,{y:-420,a:0},.45,'out').to(k,{p:1},d,'sine').exit(k+d+.05,{y:'+=560',a:0},.4,'in');h.num.to(k+d*.12,{v:h.f},d*.88,'sine');h.num.show(k+.05)}
  S.sfx(k-.35,'slide',.4);for(let i=0;i<7;i++)S.sfx(k+i*d/7,'tick',.35);
  for(const h of[L,R0]){h.g.to(nk-.02,{x:h.sd*20},.3,'back');h.kept.to(k+d*.7,{v:.35},d*.3,'sine').to(nk-.02,{v:1},.3,'out').to(nk+.35,{v:.78},.5,'io')}S.sfx(nk,'thud',.7);
  // the two halves swing away like doors
  L.g.to(EN-.22,{x:-820,rot:-5},.72,'in');R0.g.to(EN-.22,{x:820,rot:5},.72,'in');pit.to(EN-.25,{a:0,s:.8},.35,'in');bed.to(EN-.25,{a:0},.2);S.sfx(EN-.2,'whoosh',.8);
  FAR.set(T0-.05,{a:1}).set(EN+.8,{a:0});
  S.cam.to(EN-.3,{z:0},.8,'io')}
 // a kit group drawn once into one bitmap, so it can be cropped, cracked and moved cheaply
 const bakeGroup=(g,x0,y0,x1,y1,res)=>{const k=res*LO,a=createCanvas(Math.ceil((x1-x0)*k),Math.ceil((y1-y0)*k)),c=a.getContext('2d'),sv=[S._cx,S._cy,S._cz,S._cr,S._z,S._la];S._cx=S._cy=S._cz=0;S._cr=[k,0,0,k,-x0*k,-y0*k];S._z=k;S._la=1.08;g.t0=-1e9;S._node(c,g,1,[1,0,0,1,0,0],1,0);g.t0=1e9;[S._cx,S._cy,S._cz,S._cr,S._z,S._la]=sv;return{a,x:x0,y:y0,w:x1-x0,h:y1-y0}};
 const img=(c,q)=>c.drawImage(q.a,q.x,q.y,q.w,q.h);
 const poly=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()},poly2=(c,p)=>{p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};

 // ================= b3: the lab press. First one huge tooth under the ball; then both teeth under one beam, five small weights, and the beam leans =================
 if(on('lab')){
  const T0=B.b3.t0,EN=B.b4.t0,LB=S.group({z:0,order:-10}),F=1.22,X1=232,X2=848,TY=1166,XC=540,BR=96,BY=TY-262*F-BR+16;
  const LOW=G.svg(D.lowerMolar)[0];
  // back wall: a lamp, faint graph paper, a shelf with jars of extracted teeth
  const wall=S.paper(G.rect(-160,500,1400,1020),{color:'#1b2d4f',to:'#0f1a35',z:-150,plies:0,rich:false,rough:0,seed:4,paint:c=>{const g=c.createRadialGradient(540,860,40,540,880,760);g.addColorStop(0,'rgba(255,214,132,.85)');g.addColorStop(.28,'rgba(222,170,104,.46)');g.addColorStop(.62,'rgba(70,92,140,.20)');g.addColorStop(1,'rgba(4,8,24,.75)');c.fillStyle=g;c.fillRect(-160,500,1400,1020);
    M.lines(c,[...Array(36)].map((_,i)=>[[-160+i*40,500],[-160+i*40,1520]]).concat([...Array(26)].map((_,i)=>[[-160,520+i*40],[1240,520+i*40]])),{color:'#dbe7fb',w:1,a:.12});
    const jar=(x,y,s,k)=>{M.cut(c,G.rrect(x-46*s,y-118*s,92*s,118*s,18*s),{color:'#7ea3d4',to:'#34588f',lift:9,rim:1.4});M.hole(c,G.rrect(x-37*s,y-92*s,74*s,82*s,12*s),{color:'#b7d0ef',to:'#557db8',depth:6});for(let i=0;i<4;i++)M.cut(c,G.tf(G.svg(D.mini),{x:x+(-18+(i%2)*36)*s,y:y-(26+Math.floor(i/2)*34)*s,s:.26*s,rot:(i*67+k*31)%360}),{color:'enamel',to:'#d8bf8c',lift:3,rim:.6});M.cut(c,G.rrect(x-50*s,y-138*s,100*s,28*s,8*s),{color:'#f0c25a',to:'#9a651c',lift:6});M.lines(c,[[[x-30*s,y-88*s],[x-30*s,y-22*s]]],{color:'#ffffff',w:4*s,a:.6})};
    [396,XC,684].forEach((x,i)=>jar(x,850,1.12,i+7));M.cut(c,G.rect(300,850,480,20),{color:'#8a5e2e',to:'#4d3216',lift:12});for(const x of[330,750])M.cut(c,G.poly([[x-7,870],[x+7,870],[x+7,930],[x-7,930]]),{color:'#6b4522',lift:5})}});
  // threaded columns of the press frame
  for(const x of[-6,1086])LB.add(S.paper(G.rect(x-46,480,92,1040),{color:'#a5b4c6',to:'#33425c',z:-96,lift:30,thick:6,seed:85+(x>0),paint:c=>{const g=c.createLinearGradient(x-46,0,x+46,0);g.addColorStop(0,'rgba(8,14,32,.7)');g.addColorStop(.28,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(120,140,166,0)');g.addColorStop(1,'rgba(6,12,30,.85)');M.lines(c,[...Array(62)].map((_,i)=>[[x-46,480+i*17],[x+46,470+i*17]]),{color:'#22314b',w:5,emboss:.8});c.fillStyle=g;c.fillRect(x-46,480,92,1040)}}));
  LB.kids.unshift(wall);
  // two lower molars, roots in clear acrylic, access empty: walls cut step by step into the dark
  const PULP=G.svg(D.lowerMolarPulp)[0],SHAFT=[[-13,-350],[31,-350],[27,-240],[25,-108],[-12,-108],[-12,-240]],cutN=cv([[-13,-350],[31,-350],[27,-240],[25,-160],[29,-134],[42,-121],[60,-116],[80,-115],[91,-102],[88,-78],[78,-56],[58,-43],[0,-40],[-54,-43],[-74,-56],[-86,-78],[-89,-102],[-78,-115],[-56,-116],[-34,-121],[-17,-134],[-12,-160],[-12,-240]],true),cutT=cv([[-78,-350],[-76,-300],[-74,-250],[-88,-190],[-99,-158],[-97,-128],[-92,-98],[-84,-70],[-68,-47],[-42,-37],[0,-41],[42,-37],[70,-47],[86,-70],[94,-98],[99,-128],[101,-158],[92,-190],[82,-250],[84,-300],[86,-350]],true);
  const mkTooth=trad=>lazy(()=>{const g=S.group({}),t=K.tooth(S,{x:0,y:0,s:1,pulp:'pdl'}),n=S.dyn(c=>{c.save();poly(c,LOW);c.clip();chamber0(c,PULP,-80,20);if(!trad)M.hole(c,[SHAFT],{color:'#a56f3c',to:'#6b4324',depth:9,rough:.6,sh:.5,lip:'rgba(255,232,192,.8)',tex:.5});sunk(c,trad?cutT:cutN,{n:trad?7:5,d:trad?8:6,skip:trad?0:1});c.restore()},{});
    const bl=S.paper(G.rrect(-196,-34,392,400,10),{color:'#a9c8ee',to:'#4f78b4',lift:0,shadow:0,thick:0,rim:0,plies:0,rich:false,rough:.3,a:.46}),ed=S.dyn(c=>{let q=c.createLinearGradient(-196,0,196,0);q.addColorStop(0,'rgba(240,248,255,.55)');q.addColorStop(.06,'rgba(240,248,255,.05)');q.addColorStop(.12,'rgba(255,255,255,.26)');q.addColorStop(.26,'rgba(255,255,255,.04)');q.addColorStop(.92,'rgba(10,30,70,.10)');q.addColorStop(1,'rgba(10,26,64,.55)');c.fillStyle=q;c.fillRect(-196,-34,392,400);q=c.createLinearGradient(0,-52,0,-30);q.addColorStop(0,'rgba(214,232,255,.35)');q.addColorStop(1,'rgba(255,255,255,.78)');c.fillStyle=q;c.beginPath();c.moveTo(-196,-32);c.lineTo(-176,-50);c.lineTo(-152,-50);c.lineTo(-146,-32);c.fill();c.beginPath();c.moveTo(196,-32);c.lineTo(176,-50);c.lineTo(156,-50);c.lineTo(150,-32);c.fill();c.fillStyle='rgba(255,255,255,.8)';c.fillRect(-196,-35,392,4);const r=rng(trad?5:9);for(let i=0;i<20;i++){const x=r()*370-185,y=r()*340,q=2+r()*5;c.beginPath();c.arc(x,y,q,0,7);c.fillStyle='rgba(255,255,255,.16)';c.fill();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1.2;c.beginPath();c.arc(x,y,q,3,5);c.stroke()}},{});
    g.add(t,n,bl,ed);return bakeGroup(g,-230,-330,230,340,1.9)});
  const tn=mkTooth(false),tt=mkTooth(true),crack=[[92,-122],[103,-108],[99,-91],[116,-81],[113,-65],[131,-54],[152,-40]],cusp=[...crack,[270,-40],[270,-345],[84,-345],[82,-250],[90,-180]];
  // load runs down through the dentin as rings, like the fringes in a photoelastic model
  const rings=(c,trad,f,a)=>{if(a<=0)return;c.save();c.beginPath();poly2(c,LOW);c.clip();c.beginPath();c.rect(-300,-400,600,560);poly2(c,trad?cutT:cutN);c.clip('evenodd');for(const[X,Y]of trad?[[-74,-262],[78,-262]]:[[8,-262]])for(let k=0;k<8;k++){const u=((k/8+f)%1),r=16+u*270,q=Math.sin(Math.PI*u)*a;c.strokeStyle=`rgba(232,96,24,${.34*q})`;c.lineWidth=6-3*u;c.beginPath();c.arc(X,Y,r,0,7);c.stroke();c.strokeStyle=`rgba(255,214,96,${.85*q})`;c.lineWidth=2.2;c.beginPath();c.arc(X,Y,r-3.4,0,7);c.stroke()}c.restore()};
  const tooth3=(x,trad)=>S.dyn((c,t,n)=>{const v=n.get('v',t),q=n.get('q',t),T=trad?tt():tn();c.scale(F,F);c.translate(Math.sin(t*61)*q*1.6,0);if(!trad||v<=0){img(c,T);rings(c,trad,t*1.25,n.get('f',t));return}
    c.save();c.beginPath();c.rect(-400,-420,800,900);poly2(c,cusp);c.clip('evenodd');img(c,T);c.restore();
    c.save();c.translate(134,-44);c.rotate(v*.30);c.translate(-134+v*18,44+v*16);c.save();poly(c,cusp);c.clip();img(c,T);c.restore();c.lineJoin='round';for(const[w,k]of[[8,'#5b2f12'],[4,'#fff4d8']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();crack.forEach(([X,Y],i)=>i?c.lineTo(X,Y):c.moveTo(X,Y));c.stroke()}c.restore();
    for(const[w,k,d]of[[9,'#5b2f12',0],[4,'#fff0cc',-2]]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();crack.forEach(([X,Y],i)=>i?c.lineTo(X+d,Y-d):c.moveTo(X+d,Y-d));c.stroke()}},{x,y:TY,z:0});
  const A=tooth3(X1,false),C=tooth3(X2,true);
  // plinth in the middle carries the count
  const plinth=S.paper(G.rrect(XC-122,1128,244,380,14),{color:'#33456a',to:'#111c34',z:16,lift:24,thick:8,plies:0,rich:false,seed:5,paint:c=>{M.foil(c,XC-122,1128,244,380,{a:.22,angle:-60});M.hole(c,G.rrect(XC-104,1146,208,360,10),{color:'#16233f',to:'#0a1226',depth:8});for(const x of[XC-112,XC+112])M.cut(c,G.ellipse(x,1138,5),{color:'steel',lift:2})}});
  const tags=[label('Ninja',{x:X1-4,y:1258,size:42,z:8}),label('Traditional',{x:X2+38,y:1258,size:42,z:8})];LB.add(A,C,...tags);
  // beam, balls, hanger and weights turn together about the ball on the ninja tooth
  const rig=S.group({x:X1,y:BY,z:14}),bl=steelBall(BR,71),P=x=>x-X1,hx=P(XC),TOP=-BR-86;
  const beam=S.paper(G.rrect(-420,TOP-30,1580,104,10),{color:'#e2ac46',to:'#7d4c14',lift:28,thick:10,seed:72,res:1.4,paint:c=>{M.foil(c,-420,TOP-30,1580,104,{a:.6,angle:-70});M.hole(c,G.rrect(-390,TOP-8,1520,56,8),{color:'#8a5719',to:'#5d380e',depth:7});for(let i=0;i<22;i++)M.cut(c,G.ellipse(-372+i*72,TOP+20,10),{color:'#ffe09a',to:'#a8701f',lift:4,rim:1.2})}});
  const balls=S.dyn(c=>{for(const x of[X1,X2]){const a=P(x);M.cut(c,G.rect(a-58,-BR-24,116,54),{color:'#a9b9ca',to:'#46587a',lift:8});M.lines(c,[[[a-58,-BR-8],[a+58,-BR-8]],[[a-58,-BR+6],[a+58,-BR+6]]],{color:'#2a3952',w:3,emboss:.8});c.save();c.translate(a,0);cast(c,bl,[[2,14,24,.6],[1,6,10,.5]]);face(c,bl);c.restore()}});
  const RL=1106-BY-(TOP+44),rod=S.dyn((c,t)=>{c.save();c.translate(hx,TOP+44);c.rotate(-rad(rig.get('rot',t)));M.cut(c,G.rect(-9,0,18,RL),{color:'#e6edf3',to:'#7f92aa',lift:6});M.cut(c,G.rrect(-104,RL-10,208,22,8),{color:'#e6edf3',to:'#6d819b',lift:9});M.cut(c,G.ellipse(0,2,22),{color:'gold',to:'#9a651c',lift:5});c.restore()},{});
  const wt=[...Array(5)].map((_,i)=>S.paper(G.rrect(-92,-23,184,46,9),{x:hx,y:TOP+44+RL-34-i*48,z:2+i,color:'#f3c454',to:'#a86c1c',lift:16,thick:4,seed:80+i,rough:.4,plies:0,rich:false,res:1.4,paint:c=>{const g=c.createLinearGradient(-92,0,92,0);for(const[o,k]of[[0,'#5a3208'],[.07,'#a96b1b'],[.20,'#ffeeb4'],[.30,'#ffd873'],[.52,'#d69a34'],[.76,'#8d5714'],[.90,'#c28a34'],[1,'#4f2c08']])g.addColorStop(o,k);c.fillStyle=g;c.fillRect(-94,-25,188,50);M.foil(c,-92,-24,184,48,{a:.30,angle:-86});const h=c.createLinearGradient(0,-23,0,23);h.addColorStop(0,'rgba(255,250,222,.65)');h.addColorStop(.16,'rgba(255,250,222,0)');h.addColorStop(.8,'rgba(60,28,0,0)');h.addColorStop(1,'rgba(60,28,0,.55)');c.fillStyle=h;c.fillRect(-94,-25,188,50);M.lines(c,[[[-90,-12],[90,-12]],[[-90,12],[90,12]]],{color:'#6b3f0c',w:2,emboss:.9})}}));
  rig.add(rod,beam,balls,...wt);
  const five=S.counter({x:XC,y:1212,size:146,color:'yellow',lift:12,z:26}),ls=S.text('lab studies',{x:XC,y:1292,size:38,z:26,color:'enamel',lift:8});five.set(-1,{v:0});
  LB.add(rig,plinth,five,ls);
  const shd=shardSet(54,700,24),chips=S.dyn((c,t,n)=>{const T=t-n.get('v',-1);if(T>0&&T<1.4)flyShards(c,shd,X2+140,1040,T,{k:.9,vx:60,vy:-220,g:900,life:1.2,spread:.12})},{z:40});LB.add(chips);
  // corner shade and a hand wheel right in front of the lens
  const vg=S.dyn(c=>{const g=c.createRadialGradient(540,960,260,540,980,800);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.55,'rgba(4,8,24,.12)');g.addColorStop(1,'rgba(4,8,24,.82)');c.fillStyle=g;c.fillRect(-200,480,1480,1060)},{z:18});LB.add(vg);
  const hd=at('b3','harder'),br=at('b3','break?'),rv=at('b3','review'),st=at('b3','studies'),ln=at('b3','leans'),yr=at('b3','2025');
  LB.set(-1,{a:0}).set(T0-.3,{a:1});LB.t1=EN+.8;
  // camera: on the ninja tooth for the question, then back to see both
  const Z=1.72,fx=540-X1*Z,fy=1004-(TY-206)*Z;LB.set(-1,{s:Z,x:fx,y:fy}).to(T0,{s:Z*1.05,x:540-X1*Z*1.05,y:1004-(TY-206)*Z*1.05},br+.35-T0,'sine').to(br+.42,{s:1,x:0,y:0},.85,'io');S.sfx(br+.42,'whoosh',.6);
  rig.from(T0+.05,{y:'-=150'},hd-T0-.02,'io');S.sfx(hd,'thud',.9);
  for(const n of[A,C]){n.set(-1,{q:0,v:0,f:0}).to(hd+.02,{y:'+=4'},.12,'out').to(hd+.14,{y:'-=4'},.25,'spring');n.to(hd,{f:1},.2,'out').to(br-.1,{q:.8},.2).to(br+.35,{q:0},.3).to(br+.5,{f:0},.5)}
  const w0=rv,dw=(st+.15-rv)/4;wt.forEach((n,i)=>{const t=w0+i*dw;n.from(t-.26,{x:hx+(i%2?-360:360),y:'-=60',a:0,rot:i%2?-9:9},.30,'out').sfx(t,'thud',.55);five.set(t+.02,{v:i+1}).to(t+.02,{s:1.16},.08,'out').to(t+.1,{s:1},.2,'out')});five.show(w0);
  ls.from(at('b3','small'),{y:'+=40',a:0},.4,'back');
  chips.set(-1,{v:ln});A.to(ln-.7,{f:.9},.4,'in').to(ln+.6,{f:0},.7);C.to(ln-.7,{f:1},.4,'in').to(ln-.45,{q:1},.4,'in').to(ln+.04,{q:0},.1).to(ln,{v:1},.42,'bounce');S.sfx(ln-.5,'tick',.6).sfx(ln,'tear',1).sfx(ln+.1,'thud',.6);
  rig.to(ln+.03,{rot:3.2},.62,'spring');LB.to(ln-.5,{s:1.06,x:-120,y:-72},1.1,'io');
  S.cam.to(T0+.4,{z:0,x:0,y:0},.6,'io').to(rv-.2,{z:14},st-rv,'sine')}

 // ================= b4: one giant tooth made of two matched halves; both give way at nearly the same load =================
 if(on('match')){
  const T0=B.b4.t0,EN=B.b5.t0,F=2.05,CY=1392,MT=S.group({z:0,order:-6}),U=d=>G.tf(G.svg(d),{s:F}),u=p=>p.map(([x,y])=>[x*F,y*F]);
  const oS=U(D.lowerMolar)[0],dS=U(D.lowerMolarDentin)[0],pS=U(D.lowerMolarPulp)[0],cen=[0,-96*F],rel=p=>p.map(([x,y])=>[x-cen[0],y-cen[1]]);
  const pd=polar(rel(dS)),pp=polar(rel(pS).filter(([x,y])=>y<70*F)),r=rng(23);
  // cavity after access: a slim shaft on the left, the whole roof gone on the right
  const cavN=u([[0,-304],[-15,-303],...cv([[-16,-240],[-15,-152],[-22,-129],[-40,-125],[-58,-122],[-75,-129],[-93,-157],[-97,-130],[-92,-100],[-84,-74],[-72,-48],[-50,-37],[-24,-37],[0,-37]])]),cavT=u([[0,-304],[14,-304],[40,-299],[55,-283],[73,-269],...cv([[82,-274],[86,-230],[96,-186],[101,-157],[99,-126],[92,-94],[86,-70],[72,-48],[50,-37],[24,-37],[0,-37]])]),
   chN=u(cv([[-16,-330],[16,-330],[16,-240],[15,-160],[20,-134],[36,-121],[58,-116],[80,-115],[90,-102],[88,-78],[76,-56],[54,-43],[0,-41],[-54,-43],[-76,-56],[-88,-78],[-90,-102],[-80,-115],[-58,-116],[-36,-121],[-20,-134],[-15,-160],[-16,-240]],true)),
   chT=u(cv([[-80,-370],[0,-370],[80,-370],[80,-290],[86,-230],[96,-186],[101,-157],[99,-126],[92,-94],[86,-70],[72,-48],[50,-38],[0,-37],[-50,-38],[-72,-48],[-86,-70],[-92,-94],[-99,-126],[-101,-157],[-96,-186],[-86,-230],[-80,-290]],true));
  const paintHalf=sd=>c=>{for(let k=1;k<=6;k++){const s=smoothP(G.offset([oS],-k*11)[0],4),q=mix('#fffdf6','#e6cfa2',k/6*.9);M.hole(c,[s],{color:q,to:mix(q,'#c79f62',.28),depth:3.6,rough:.6,sh:.42,lip:'rgba(255,255,246,.8)',tex:.4})}
   const rods=[];for(let i=0;i<220;i++){const a=-Math.PI*1.12+i/219*Math.PI*1.24,q=pd(a),x0=Math.cos(a),y0=Math.sin(a),e=q+8+r()*4;rods.push([[cen[0]+x0*e,cen[1]+y0*e],[cen[0]+x0*(e+34)+y0*5,cen[1]+y0*(e+34)-x0*5],[cen[0]+x0*(e+66),cen[1]+y0*(e+66)]])}M.lines(c,rods,{color:'#b08a52',w:1.3,a:.22});
   M.hole(c,[dS],{color:'#efcf93',to:'#c68e48',depth:9,rough:.7,lip:'rgba(255,248,226,.9)'});
   for(let k=1;k<=7;k++){const s=[];for(let i=0;i<200;i++){const a=i/200*TAU,q=lerp(pd(a),pp(a),k/8);s.push([cen[0]+q*Math.cos(a),cen[1]+q*Math.sin(a)])}c.save();c.beginPath();c.rect(-900,-900,1800,900+20);c.clip();M.hole(c,[smoothP(s,3)],{color:mix('#efcf93','#bf8443',k/7*.8),to:mix('#c68e48','#8f5a26',k/7*.7),depth:4,rough:.7,sh:.45,lip:'rgba(255,240,205,.5)'});c.restore()}
   const tub=[];for(let i=0;i<260;i++){const a=-Math.PI*1.14+i/259*Math.PI*1.28,p=[];for(let k=0;k<=8;k++){const t=k/8,A=a+.07*Math.sin(t*5.4)+(r()-.5)*.003,q=lerp(pp(A)+4,pd(A)-3,t);p.push([cen[0]+q*Math.cos(A),cen[1]+q*Math.sin(A)])}tub.push(p)}M.lines(c,tub,{color:'#7a4a1c',w:1.3,a:.25});M.lines(c,tub.map(p=>p.map(([x,y])=>[x+1.4,y+1.7])),{color:'#fff2cf',w:1.1,a:.28});
   chamber0(c,pS,-150,30);if(sd<0)M.hole(c,[u([[-16,-330],[16,-330],[16,-108],[-16,-108]])],{color:'#a56f3c',to:'#6b4324',depth:9,rough:.6,sh:.5,lip:'rgba(255,232,192,.8)',tex:.5});c.save();c.beginPath();c.rect(sd<0?-900:0,-900,900,1200);c.clip();const cw=sd<0?chN:chT;sunk(c,smoothP(cw,1),{n:sd<0?5:8,d:sd<0?11:15,skip:sd<0?1:0});c.restore();
   // filled canals
   for(const x of[-88,-70,74,92])M.cut(c,G.strip(u([[x,-44],[x*1.08,-6],[x*1.2,40]]),20),{color:'#ef9149',to:'#b85c1f',lift:4})};
  const mk=sd=>{const g=S.group({x:540,y:CY,z:0}),back=S.paper(G.rect(sd<0?-700:0,-880,700,960),{color:'#24365a',to:'#131f3a',z:-70,lift:30,thick:10,plies:0,rich:false,rough:.8,px:0,py:0,seed:100+sd,paint:c=>{const q=c.createRadialGradient(0,-430,80,0,-430,680);q.addColorStop(0,'rgba(255,206,112,.95)');q.addColorStop(.42,'rgba(230,160,70,.42)');q.addColorStop(1,'rgba(6,10,28,.55)');c.fillStyle=q;c.fillRect(-700,-900,1400,1000);
    for(let i=0;i<5;i++)M.cut(c,G.add(G.ellipse(0,-430,640-i*72),G.ellipse(0,-430,612-i*72)),{color:mix('#2a3f68','#c08a3c',i/4),to:mix('#182747','#8a5a22',i/4),lift:7,rim:.9,tex:.5})}}),
    half0=S.paper(half([oS],-sd,0,0),{color:'#fffdf6',to:'#e8d3a8',lift:32,thick:9,plies:0,rich:false,rough:.7,px:0,py:0,res:1.15,seed:102+sd,rim:1.6,paint:paintHalf(sd)}),
    cav=sd<0?cavN:cavT,fill=S.paper([cav],{color:'#dfeafa',to:'#8fb0dc',lift:7,thick:3,plies:0,rich:false,rough:.5,rim:1.4,seed:104+sd,paint:c=>{const Y=[-262,-222,-182,-146,-112,-78];Y.forEach((y,i)=>M.cut(c,u([[-130,y+(i%2?12:-10)],[130,y+(i%2?-10:12)],[130,60],[-130,60]].map(p=>p)).length?[u([[-130,y+(i%2?12:-10)],[130,y+(i%2?-10:12)],[130,60],[-130,60]])]:[],{color:mix('#eef4fd','#8db0de',i/7),to:mix('#cfe0f6','#6d94cb',i/7),lift:4,rim:.9,sh:.4}));c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(sd*3,-640);c.lineTo(sd*14,-640);c.lineTo(sd*14,-90);c.lineTo(sd*3,-90);c.fill()}});
   const ck=K.crack(S,(sd<0?[[-52,-271],[-60,-236],[-50,-206],[-70,-176],[-104,-150],[-112,-112],[-128,-74]]:[[88,-276],[100,-236],[92,-204],[108,-170],[102,-132],[122,-100],[130,-66]]).map(([x,y])=>[x*F,y*F]),{w:13,z:3,glow:false});
   g.add(back,half0,fill,ck);return{g,back,half0,fill,ck,sd}};
  const L=mk(-1),Rr=mk(1);MT.add(L.back,Rr.back);
  for(const h of[L,Rr]){h.back.o.x=540;MT.add(h.g)}
  // the backs ride with their halves
  for(const h of[L,Rr]){h.back.k.x=undefined;h.back.k.y=undefined;h.back.set(-1,{x:540,y:CY})}
  const sB=steelBall(214,73),dome=S.dyn(c=>{M.cut(c,G.rect(-120,-420,240,250),{color:'#8c9db3',to:'#4a5b74',lift:12});cast(c,sB,[[2,14,24,.6],[1,6,10,.5]]);face(c,sB)},{x:540,y:CY-303*F-208,z:16});
  const seam=S.dyn((c,t,n)=>{const v=n.get('v',t);if(v<=0)return;c.globalCompositeOperation='screen';c.globalAlpha=v;const g=c.createLinearGradient(-60,0,60,0);g.addColorStop(0,'rgba(255,190,70,0)');g.addColorStop(.5,'rgba(255,238,180,1)');g.addColorStop(1,'rgba(255,190,70,0)');c.fillStyle=g;c.fillRect(-60,-660,120,700)},{x:540,y:CY,z:5});seam.set(-1,{v:0});
  // load columns, from zero, .6 px per newton
  const PX=.6,col=(x,N0,gold)=>{const h=N0*PX,g=S.group({x,y:1404,z:34}),w=212,n=S.paper(G.rrect(-w/2,-h,w,h+60,10),{color:gold?'#f2bf47':'#cdd8e3',to:gold?'#a8691a':'#5f728c',lift:26,thick:8,plies:0,rich:false,rough:.5,dir:'up',px:0,py:0,seed:gold?110:111,paint:c=>{M.foil(c,-w/2,-h,w,h+60,{a:.62,angle:-80});M.hole(c,G.rrect(-w/2+16,-h+150,w-32,h,8),{color:gold?'#b97a22':'#74879f',to:gold?'#7c4c12':'#435570',depth:7});for(let i=1;i*100<N0;i++){const y=-i*100*PX,b=i%5===0;if(y<-h+158)continue;M.lines(c,[[[-w/2+16,y],[-w/2+(b?96:58),y]],[[w/2-16,y],[w/2-(b?96:58),y]]],{color:gold?'#ffe5a0':'#eaf2fa',w:b?5:3,a:.8})}M.cut(c,G.rect(-w/2,-h,w,12),{color:gold?'#ffe7a6':'#f4f8fb',lift:2})}}),num=S.counter({x:0,y:0,size:102,color:'night',lift:0,shadow:0,thick:0,rim:-.8,tex:.3,ls:-.045}),un=S.text('N',{x:0,y:0,size:46,color:'night',lift:0,shadow:0,thick:0});num.set(-1,{v:0,y:-h+66}).set(-1,{y:-h+58});un.set(-1,{y:-h+122});g.add(n,num,un);return{g,n,num,un,N0,h}};
  const cL=col(148,949,true),cR=col(932,903,false),pv=label('P = 0.975',{x:540,y:1258,size:40,z:30});
  const nm=[label('Ninja',{x:176,y:690,size:40,z:20}),label('Traditional',{x:886,y:690,size:40,z:20})];nm.forEach((n,i)=>n.from(T0+.42+i*.12,{y:'-=150',a:0},.4,'back').sfx(T0+.45+i*.12,'tap',.35));
  MT.add(seam,dome,cL.g,cR.g,pv,...nm);
  MT.set(-1,{a:0}).set(T0-.4,{a:1});MT.t1=EN+.6;
  const mt=at('b4','matched,'),rs=at('b4','restored'),mo=at('b4','molars'),fo=at('b4','found'),si=at('b4','significant'),eg=at('b4','edge.');
  for(const h of[L,Rr])for(const n of[h.g,h.back]){n.from(T0-.34,{x:540+h.sd*760},.72,'out');n.to(T0-.33,{},.01);n.to(mt-.14,{x:540+h.sd*2},.16,'in').to(mt+.03,{x:540},.2,'out')}
  for(const h of[L,Rr])for(const n of[h.g,h.back]){n.k.x=[{t:-1e9,d:0,a:540+h.sd*760,b:540+h.sd*760,e:E.lin},{t:T0-.34,d:.74,a:540+h.sd*760,b:540+h.sd*34,e:E.out},{t:mt-.16,d:.18,a:540+h.sd*34,b:540,e:E.in}]}
  S.sfx(T0-.3,'whoosh',.8).sfx(mt,'thud',.9);seam.to(mt-.02,{v:1},.06,'out').to(mt+.06,{v:0},.7,'out');
  for(const h of[L,Rr])h.fill.from(rs-.06,{y:-560},.5,'bounce');S.sfx(rs+.3,'drop',.7);
  dome.from(mo-.1,{y:'-=330'},.5,'in');S.sfx(mo+.38,'thud',.7);
  const t1=fo+.02,t2=si+.12;for(const q of[cL,cR]){q.n.from(t1,{wipe:0},t2-t1,'sine');q.num.show(t1+.1).to(t1,{v:q.N0},t2-t1,'sine');q.un.from(t2-.02,{a:0,y:'+=16'},.22,'out');q.num.from(t1+.02,{y:-40},t2-t1-.02,'sine');}
  for(const h of[L,Rr]){h.ck.open(t2,.32,'out');h.g.to(t2,{y:CY+7},.07,'out').to(t2+.07,{y:CY},.4,'spring')}
  dome.to(t2-.5,{y:'+=8'},.5,'in');S.sfx(t2,'tear',.9);
  pv.from(eg-.1,{s:.4,a:0},.36,'back').sfx(eg-.05,'pop',.5);
  S.cam.to(T0-.3,{x:0,y:0,z:-20},.7,'io').to(T0+.6,{z:26},mt-T0-.6,'sine').to(mo,{z:36,y:-2},fo-mo,'sine').to(si,{z:52,y:4},EN-si-.3,'sine')}

 // ================= b5: the iris closes over the lab and becomes a clock; the wedge is 20.5 minutes of a 60 minute dial =================
 if(on('clock')){
  const T0=B.b5.t0,EN=B.b6.t0,DEG=20.5*6,SC=1.23,RB=310;
  // dial ring round the bezel
  const dial=off(S.paper(G.add(G.ellipse(0,0,RB+2),G.ellipse(0,0,R+12)),{color:'#1c2c4d',to:'#0f1a34',thick:9,plies:0,rich:false,rough:.4,seed:120,rim:1.6,res:1.4,paint:c=>{M.foil(c,-RB,-RB,2*RB,2*RB,{a:.16,angle:-50});for(let i=0;i<60;i++){const a=i*6*Math.PI/180-Math.PI/2,b=i%5===0,r0=b?R+20:R+30,w=b?7:3;c.save();c.rotate(a);M.cut(c,G.rrect(r0,-w/2,RB-8-r0,w,w/2),{color:b?'#f6cd68':'#b9c6d8',to:b?'#c8871f':'#8395ae',lift:2.4,rim:.7,rough:0,tex:.2});c.restore()}}}));
  const wedge=S.dyn((c,t,n)=>{const v=n.get('v',t);if(v<=0)return;const a0=-Math.PI/2,a1=a0+rad(DEG*v),r0=NINJA+7,r1=R-4;c.save();c.globalAlpha*=n.get('k',t);const pth=()=>{c.beginPath();c.arc(0,0,r1,a0,a1);c.arc(0,0,r0,a1,a0,true);c.closePath()};c.save();c.shadowColor='rgba(20,8,0,.6)';c.shadowBlur=22;c.shadowOffsetX=9;c.shadowOffsetY=14;const g=c.createLinearGradient(-80,-R,R,R*.6);g.addColorStop(0,'#ffd873');g.addColorStop(.5,'#f0b53c');g.addColorStop(1,'#cc8420');pth();c.fillStyle=g;c.fill();c.restore();pth();c.clip();M.foil(c,-R,-R,2*R,2*R,{a:.34,angle:-38});for(let i=1;i<20.5*v;i++){const q=a0+rad(i*6),b=i%5===0;M.lines(c,[[[(r1-(b?34:20))*Math.cos(q),(r1-(b?34:20))*Math.sin(q)],[(r1+4)*Math.cos(q),(r1+4)*Math.sin(q)]]],{color:'#7a4a0c',w:b?4:2.2,emboss:.8})}c.lineWidth=5;c.strokeStyle='rgba(255,246,206,.85)';pth();c.stroke();c.restore()},{z:2});wedge.set(-1,{v:0,k:1});
  const handSp=off(S.paper([[[-10,-NINJA-6],[-6,-R+40],[0,-R+8],[6,-R+40],[10,-NINJA-6]]],{color:'#e4ebf1',to:'#8295ad',thick:4,plies:0,rich:false,rough:.3,seed:121,px:0,py:0,rim:1.3,paint:c=>{M.foil(c,-10,-R,20,R+20,{a:.6,angle:0})}}));
  const hand=S.dyn((c,t,n)=>{c.save();c.rotate(rad(n.get('d',t)));cast(c,handSp,[[1,7,11,.6],[0,2,4,.5]]);face(c,handSp);c.restore();M.cut(c,G.add(G.ellipse(0,0,NINJA+14),G.ellipse(0,0,NINJA+1)),{color:'#f3cd74',to:'#b9761c',lift:6,rim:1.2,rough:.2})},{z:5});hand.set(-1,{d:0});
  const dialN=S.dyn(c=>{cast(c,dial,[[1,8,14,.6],[0,3,5,.5]]);face(c,dial)},{z:1});
  const num=S.counter({x:102,y:-104,size:88,prefix:'+',color:'night',lift:0,shadow:0,thick:0,rim:-.8,tex:.3,ls:-.045,z:4}),mn=S.text('min',{x:134,y:-38,size:46,color:'night',lift:0,shadow:0,thick:0,z:4});num.set(-1,{v:0});
  H.add(dialN,wedge,num,mn,hand);
  // the file that works through the pinhole, close to the lens
  const fl=K.file(S,{x:0,y:0,s:1.22,z:70,rot:0,color:'purple',len:285}),fg=S.group({x:0,y:0,z:30});fg.add(fl);H.add(fg);
  const cl=at('b5','clearer.'),ac=at('b5','access'),sh=at('b5','shaping'),tk=at('b5','took'),tw=at('b5','20'),mi=at('b5','minutes'),lo=at('b5','longer.');
  // the iris comes in huge and see-through, and shuts on the lab
  H.set(T0-.42,{a:1,s:4.6,x:540,y:1016,rot:26}).to(T0-.40,{s:SC,rot:0},.86,'out');
  for(const n of[unknown,q1])n.t1=T0-1;bowN.set(T0-.45,{a:0});knob.set(T0-.45,{a:0});
  tooth.set(T0-.45,{thru:1,r:TRAD,rays:0,lit:1,warm:0,hold:0}).to(T0-.18,{r:NINJA},.56,'in').set(T0+.40,{thru:0});tooth.to(T0+.4,{rays:1},.4,'out');S.sfx(T0-.38,'whoosh',.9).sfx(T0+.36,'snip',1);
  for(const n of[dialN,hand])n.from(cl-.12,{s:.72,a:0},.46,'back');S.sfx(cl,'tick',.7);
  dialN.k.s=[{t:-1e9,d:0,a:.84,b:.84,e:E.lin},{t:cl-.12,d:.46,a:.84,b:1,e:E.back}];
  // file in, turning and pecking
  fg.from(ac-.32,{x:-460,y:230,a:0},.42,'out');S.sfx(ac-.2,'slide',.5);fl.set(-1,{rot:-116});fg.set(ac,{});
  for(let i=0;i<5;i++){const t=ac+.12+i*.3;fg.to(t,{x:-24,y:12},.14,'io').to(t+.14,{x:0,y:0},.13,'in');fl.to(t,{rot:i%2?-112:-121},.24,'io');S.sfx(t+.2,'tick',.3)}
  fg.exit(tw-.42,{x:-520,y:260},.4,'in');
  hand.to(tk,{d:DEG*.42},tw-tk-.05,'sine').to(tw-.02,{d:DEG},mi-tw+.3,'out');wedge.to(tk,{v:.42},tw-tk-.05,'sine').to(tw-.02,{v:1},mi-tw+.3,'out');
  for(let i=0;i<9;i++)S.sfx(tk+i*(mi+.2-tk)/9,'tick',.45);
  num.from(tw+.02,{s:.5,a:0},.36,'back').to(tw,{v:20},.38,'out').sfx(tw+.04,'pop',.6);mn.from(mi-.02,{y:'+=26',a:0},.3,'out');
  tooth.to(lo-.05,{lit:1.3},.15,'out').to(lo+.1,{lit:1},.4);
  S.cam.to(T0-.4,{x:0,y:0,z:0},.8,'io').to(cl,{z:24},tk-cl,'sine').to(tk,{z:60},EN-tk-.3,'sine')}

 // ================= b6 and b7: a specimen drawer of 60 extracted upper first molars; an opening lights when MB2 is found =================
 const CELL=i=>[540+(i%12-5.5)*85.5,672+Math.floor(i/12)*97],HOME=29; // 12 x 5 = 60
 let DR=null,FLOOR=null;
 if(on('drawer')){
  const T0=B.b6.t0,EN=B.b7.t0,[hx,hy]=CELL(HOME);DR=S.group({z:0,order:-4});
  const wood=(c,x,y,w,h,sd,k0,k1)=>{const N=noise1(sd),g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,k0);g.addColorStop(1,k1);c.fillStyle=g;c.fillRect(x,y,w,h);const L=[];for(let j=0;j<h/7;j++){const p=[];for(let q=0;q<=40;q++){const X=x+q/40*w;p.push([X,y+j*7+N(X/170+j*.13)*9+N(X/46+j)*2])}L.push(p)}M.lines(c,L,{color:'#2c1606',w:1.4,a:.32});M.lines(c,L.map(p=>p.map(([a,b])=>[a,b+1.8])),{color:'#ffdfa6',w:1,a:.16})};
  const wells=[...Array(60)].map((_,i)=>{const[x,y]=CELL(i);return G.rrect(x-40.5,y-45.5,81,91,17)[0]});
  const tray=S.paper(G.rect(-90,540,1260,620),{color:'#6e4420',to:'#4a2b12',lift:10,plies:0,rich:false,rough:0,seed:130,res:1.5,paint:c=>{wood(c,-90,540,1260,620,7,'#9a6733','#5c371b');for(const w of wells){M.cut(c,[G.offset([w],3)[0]||w],{color:'#c08a4a',to:'#7d5128',lift:1.6,rim:1.3});M.hole(c,[w],{color:'#1c3668',to:'#0d1c3c',depth:13,rough:.4,lip:'rgba(255,226,170,.75)',tex:.8})}}});
  // one pool of lamp light over the middle, corners fall away
  const lamp=S.dyn(c=>{const g=c.createRadialGradient(520,820,60,540,860,690);g.addColorStop(0,'rgba(255,214,130,.17)');g.addColorStop(.42,'rgba(255,190,90,.03)');g.addColorStop(.62,'rgba(6,6,20,.22)');g.addColorStop(1,'rgba(4,6,20,.80)');c.fillStyle=g;c.fillRect(-90,540,1260,620)},{z:3});
  const front=S.paper(G.rect(-90,1128,1260,340),{color:'#7a4c24',to:'#4b2b12',lift:26,thick:10,plies:0,rich:false,rough:.8,seed:131,z:20,paint:c=>{wood(c,-90,1128,1260,340,9,'#a06a35','#4b2b12');M.lines(c,[[[-90,1140],[1170,1140]]],{color:'#ffdc9c',w:2.4,a:.6})}});
  // three brass label holders, one per opening
  const FR=[[184,'Ninja'],[540,'Conservative'],[896,'Traditional']],frames=FR.map(([x,nm],i)=>{const g=S.group({x,y:1226,z:24}),b=S.paper(G.add(G.rrect(-162,-93,324,186,16),G.rrect(-145,-76,290,152,8)),{color:'gold',to:'#935c18',lift:14,thick:6,plies:0,rich:false,seed:134+i,rough:.4,paint:c=>{M.foil(c,-162,-94,324,188,{a:.75,angle:-42});for(const[a,d]of[[-153,-84],[153,-84],[-153,84],[153,84]])M.cut(c,G.ellipse(a,d,5),{color:'#fbe3a0',to:'#8a5616',lift:2})}}),slot=S.paper(G.rrect(-152,-83,304,166,8),{color:'#2b190b',to:'#3d2411',lift:0,shadow:0,rim:0,thick:0,plies:0,rich:false,seed:137+i,paint:c=>M.hole(c,G.rrect(-147,-78,294,156,8),{color:'#241407',to:'#4a2c15',depth:10})}),card=S.paper(G.rrect(-144,-75,288,150,5),{color:'cream',to:'#e2cb98',lift:3,thick:1,plies:0,rough:.4,seed:140+i,paint:c=>{c.fillStyle='#1a2742';c.font=font(36,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText(nm,0,61)}}),n=S.counter({x:0,y:-18,size:112,color:i===1?'#8a4f12':'night',suffix:'%',lift:0,shadow:0,thick:0,rim:0,tex:.3,ls:-.045});n.set(-1,{v:0});g.add(slot,card,n,b);return{g,b,slot,card,n,x}});
  const rn=rng(44),jit=[...Array(60)].map((_,i)=>({k:Math.floor(rn()*3),r:(rn()-.5)*13,s:.95+rn()*.08,u:rn()})),ord=[...Array(60).keys()].sort((a,b)=>jit[a].u-jit[b].u),rank=[];ord.filter(i=>i!==HOME).forEach((i,n)=>rank[i]=n);rank[HOME]=59; // rank below 19 = found by ninja, below 32 conservative, below 36 traditional; HOME stays dark
  const teeth=S.dyn((c,t,n)=>{const F=n.get('f',t),wv=n.get('w',t),home=n.get('home',t),dm=n.get('dim',t),sp=mini();for(let i=0;i<60;i++){if(i===HOME&&home<.5)continue;const[x,y]=CELL(i),j=jit[i],q=sp[i===HOME?0:j.k],d=Math.hypot(x-hx,y-hy)/660,rr=wv<=0?NINJA:lerp(lerp(NINJA,TRAD-8,E.io(clamp(wv*1.7-d*.7))),CONS,E.io(clamp((wv-1)*1.7-d*.7))),lt=clamp(F-rank[i]);c.save();c.translate(x,y);c.rotate(rad(i===HOME?0:j.r));const z=i===HOME?1:j.s;c.scale(z,z);cast(c,q,[[1,6,9,.65],[0,2,3,.55]]);face(c,q);if(dm>0&&lt<1){c.globalAlpha=dm*.42*(1-lt);c.fillStyle='#0a1024';const o=crownOut;c.beginPath();for(let k=0;k<o.length;k+=6)c.lineTo(o[k][0]*MS*shp[i===HOME?0:j.k][0],o[k][1]*MS*shp[i===HOME?0:j.k][1]);c.fill();c.globalAlpha=1}pit(c,rr,lt);if(lt>0)halo(c,0,0,60,.34*lt);c.restore()}},{z:2});
  teeth.set(-1,{f:0,w:0,home:0,dim:0});
  DR.add(tray,teeth,lamp,front);for(const f of frames)DR.add(f.g);
  DR.set(-1,{a:0}).set(T0-.12,{a:1});
  const nj=at('b6','ninja'),rv=at('b6','revealed'),th=at('b6','third.'),wd=at('b6','Widened'),si=at('b6','size,'),sx=at('b6','60%.');
  // the camera pulls back: the clock shrinks until it is one tooth among sixty
  const Z0=T0-.12,ZD=1.0,H0=1.23;for(const k of H.kids)if(![dam,tooth,bowN,knob].includes(k)&&k.t1>1e8)k.exit(T0+.42,{a:0},.2,'in');
  dam.to(T0-.12,{a:0},.26,'in').set(T0+1,{a:0});tooth.to(T0-.1,{rays:0,lit:0},.5);H.set(Z0+ZD,{a:0});teeth.set(Z0+ZD-.01,{home:1});S.sfx(Z0,'whoosh',.8).sfx(Z0+ZD-.08,'drop',.7);
  const zoomOut=t=>{const u=(t-Z0)/ZD;if(u<0||u>=1)return null;const e=E.io(u),h=Math.exp(lerp(Math.log(H0),Math.log(MS),e)),k=h/MS,px=lerp(540,hx,e),py=lerp(1016,hy,e);return{h,k,px,py}};
  frames[1].card.t0=1e9;frames[1].n.t0=1e9;frames[2].card.t0=1e9;frames[2].n.t0=1e9;frames[0].n.t0=1e9;
  frames[0].card.from(nj-.12,{y:'-=130'},.34,'out').sfx(nj,'flip',.6);
  frames[0].n.from(rv,{a:0},.1).to(rv,{v:32},th-rv+.12,'sine');teeth.to(rv,{f:19},th-rv+.12,'lin').to(rv,{dim:1},.7);for(let i=0;i<10;i++)S.sfx(rv+i*(th+.1-rv)/10,'tick',.4);
  teeth.to(wd,{w:1},si-wd,'sine').to(wd,{dim:.35},.3);S.sfx(wd,'slide',.7);const tr=at('b6','traditional');frames[2].card.from(tr-.05,{y:'-=130'},.34,'out').sfx(tr,'flip',.6);
  frames[2].n.from(si-.05,{a:0},.1).to(si-.05,{v:60},sx-si+.35,'sine');teeth.to(si-.05,{f:36},sx-si+.35,'lin').to(sx,{dim:1},.4);for(let i=0;i<6;i++)S.sfx(si+i*(sx+.25-si)/6,'tick',.45);
  S.cam.to(T0-.1,{x:0,y:0,z:0},.7,'io').to(T0+1.1,{z:14},nj-T0+.4,'sine').to(wd,{z:26},EN-wd-.2,'sine');
  // b7: the middle opening. Four lights go out, 32 stay
  const cn=at('b7','Conservative'),ac=at('b7','access'),cm=at('b7','came'),co=at('b7','close,');
  frames[1].card.from(cn-.02,{y:'-=130'},.34,'out').sfx(cn+.05,'flip',.7);teeth.to(ac-.1,{w:2,dim:.35},cm-ac+.1,'sine').to(ac+.1,{f:32},cm-ac+.15,'lin').to(cm,{dim:1},.4);S.sfx(ac,'slide',.6);
  frames[1].n.from(ac+.05,{a:0},.1).to(ac,{v:53},co-ac,'sine');

  // ----- the dive: down through one opening that is still dark, onto the chamber floor -----
  const FS=2.68,LX=x=>(x+112)*FS-55,LY=y=>(y+108)*FS-265,O=OR.map(([x,y])=>[LX(x),LY(y)]),CX=LX(0),CY=LY(0),FL=FLOOR=S.group({x:540,y:985,order:10}),n3=noise1(31),n4=noise1(37);
  const gr=[[O[0],[-40,-120],O[3],.20,30],[O[3],[120,220],O[2],.15,26],[O[0],[250,-270],O[1],.13,24],[O[1],[470,160],O[2],.10,22]].map(([a,m,b,d,w])=>({p:cv([a,m,b]).filter((_,i)=>i%4===0),d,w}));
  const HT=(x,y)=>{const X=x+n3(y/90)*16,Y=y+n4(x/90)*16,d=Math.hypot(X-CX,Y-CY)/(CONS*FS);let h=.44+n3((x+y*.6)/150)*.05+n4((y-x*.5)/120)*.05+1.15*Math.pow(clamp((d-.72)/.52),1.5);for(const g of gr)h-=g.d*Math.exp(-((lineD(X,Y,g.p)/g.w)**2));[[108,.66,1.05],[78,.44,.7],[92,.62,1],[104,.62,1]].forEach(([r,D0],i)=>{const o=O[[0,1,2,3][i]],R1=[112,92,104,84][i],u=Math.hypot(X-o[0],(Y-o[1])*1.06)/R1;h-=.74*Math.exp(-Math.pow(u,2.6))});return h};
  const FRP=[[-.32,'#160703'],[-.10,'#2c1409'],[.08,'#4c2810'],[.24,'#7a481f'],[.38,'#a36a34'],[.50,'#bf8b50'],[.66,'#d9b27a'],[.9,'#ecd6ab'],[1.3,'#f8eed8']];
  const bed=S.paper(G.rect(-760,-680,1780,1430),{color:'#160703',to:'#0d0402',lift:0,shadow:0,rim:0,thick:0,plies:0,rich:false,rough:0,res:1.1,seed:160,px:0,py:0,paint:c=>{const F=field(HT,-774,-694,1034,764,7),L=[-.26,-.16,-.06,.03,.11,.18,.25,.31,.365,.415,.46,.505,.56,.63,.72,.82,.94,1.08,1.24,1.4];relief(c,F,L,(v,i)=>{const k=ramp(FRP,v);return[k,mix(k,'#5a3216',.26)]},{lift:i=>i<7?10:7,ease:6,rim:1.1,sh:.62,tex:.5,rough:.6});
    // dentin tubules: rows of pin pricks that run down into each canal
    const r=rng(9);c.fillStyle='rgba(58,26,8,.42)';for(let i=0;i<2300;i++){const x=-750+r()*1760,y=-670+r()*1410,h=HT(x,y);if(h<.36||h>.86)continue;c.beginPath();c.ellipse(x,y,1.5+r()*1.2,1.1+r()*.7,r()*3,0,7);c.fill()}
    M.lines(c,gr.map(g=>g.p.map(([x,y])=>[x-n3(y/90)*16,y-n4(x/90)*16])),{color:'#341506',w:5,a:.62,emboss:.5});
    c.globalCompositeOperation='multiply';const g=c.createRadialGradient(60,-60,160,60,-20,820);g.addColorStop(0,'rgba(255,246,226,1)');g.addColorStop(.55,'rgba(214,170,130,1)');g.addColorStop(1,'rgba(92,58,48,1)');c.fillStyle=g;c.fillRect(-790,-710,1840,1490);c.globalCompositeOperation='source-over'}});
  const night=S.dyn((c,t,n)=>{const v=n.get('v',t);if(v<=0)return;c.fillStyle=`rgba(24,11,8,${v})`;c.fillRect(-790,-710,1840,1490)},{z:1});night.set(-1,{v:.12});
  const lampF=S.dyn((c,t,n)=>{const v=n.get('v',t),o=n.get('o',t);if(v>0){c.globalCompositeOperation='screen';const g=c.createRadialGradient(-10,-90,30,0,-60,520);g.addColorStop(0,`rgba(255,226,170,${.36*v})`);g.addColorStop(.5,`rgba(255,196,110,${.14*v})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-790,-710,1840,1490);c.globalCompositeOperation='source-over'}if(o>0){const[X,Y]=O[3],q=Math.min(1,o),R1=96*o;halo(c,X,Y,330*o,.55);const g=c.createRadialGradient(X,Y,4,X,Y,R1);g.addColorStop(0,`rgba(255,251,228,${q})`);g.addColorStop(.30,`rgba(255,226,120,${q})`);g.addColorStop(.62,`rgba(244,160,40,${.92*q})`);g.addColorStop(1,'rgba(150,66,8,0)');c.fillStyle=g;c.beginPath();c.arc(X,Y,R1,0,7);c.fill();halo(c,X,Y,120*o,.9)}},{z:2});lampF.set(-1,{v:0,o:0});
  // the shelf of dentin that hides MB2, as five loose sheets; the ultrasonic tip takes them off one by one
  const SH=cv([[-372,-30],[-262,-62],[-150,-84],[-52,-70],[46,-74],[106,-30],[118,34],[84,98],[6,122],[-92,112],[-196,130],[-318,112],[-388,60]],true),shelf=[0,1,2,3,4].map(i=>{const s=i?smoothP(G.offset([SH],-i*19)[0],3):SH,hole=[52,30,0,0,0][i];return S.paper(hole?G.add([s],G.blob(O[3][0]+4,O[3][1],hole,hole*.9,{n:9,wob:.12,seed:5+i})):[s],{color:mix('#d2a468','#f6e6c4',i/4),to:mix('#a87238','#dcbd86',i/4),lift:12,thick:5,plies:0,rich:false,rough:1,px:0,py:0,z:3+i,seed:170+i,rim:1.3,paint:c=>{const q=rng(60+i);c.fillStyle='rgba(98,52,18,.36)';for(let k=0;k<130;k++){c.beginPath();c.ellipse(-380+q()*500,-80+q()*210,1.6,1.1,q()*3,0,7);c.fill()}}})});
  const chipP=[...Array(46)].map((_,i)=>{const q=rng(300+i),a=q()*TAU,n=4+Math.floor(q()*3),s=4+q()*q()*19,el=.3+q()*.5;return{p:[...Array(n)].map((_,k)=>{const b=(k+q()*.75)/n*TAU,m=.55+q()*.6;return[s*Math.cos(b)*m,s*Math.sin(b)*m*el]}),a,v:240+q()*420,w:(q()-.5)*900,d:q()*.5,c:mix('#f3deb6','#b9803f',q())}});
  const chips=S.dyn((c,t,n)=>{const T=t-n.get('v',-1);for(const k of chipP){const u=T-k.d;if(u<0||u>.75)continue;c.save();c.translate(O[3][0]+Math.cos(k.a)*k.v*u,O[3][1]+Math.sin(k.a)*k.v*u-150*u+620*u*u);c.rotate(rad(k.w*u));c.globalAlpha=clamp((.75-u)/.25);c.fillStyle='rgba(20,6,0,.4)';c.beginPath();k.p.forEach(([x,y])=>c.lineTo(x+4,y+7));c.fill();c.fillStyle=k.c;c.beginPath();k.p.forEach(([x,y])=>c.lineTo(x,y));c.fill();c.strokeStyle='rgba(255,250,230,.7)';c.lineWidth=1.4;c.stroke();c.restore()}},{z:20});
  const us=K.ultrasonicTip(S,{x:0,y:0,s:1.5,rot:40,z:26}),ug=S.group({x:O[3][0]+14,y:O[3][1]-6,z:20});ug.add(us);
  FL.add(bed,night,lampF,...shelf,chips,ug);
  const nd=at('b7','needs'),mi=at('b7','microscope'),ul=at('b7','ultrasonics.'),EB=B.b8.t0,us0=ul-.52,cut0=ul-.12,Zd=co+.34,DZ=1.05,H1=3.3;
  FL.set(-1,{a:0}).set(Zd,{a:1});H.set(Zd-.02,{a:1});tooth.set(Zd-.1,{thru:1,r:CONS,lit:0,warm:0,hold:0,rays:0,veil:0}).to(Zd+.15,{veil:1},.7,'io');teeth.set(Zd,{home:0});DR.set(Zd+.80,{a:0});S.sfx(Zd,'whoosh',.9);
  const zoomIn=t=>{const u=(t-Zd)/DZ;if(u<-.06)return null;const e=E.io(clamp(u)),h=Math.exp(lerp(Math.log(MS),Math.log(H1),e)),k=h/MS,px=lerp(hx,540+CX,e),py=lerp(hy,985+CY,e),f=h/FS*(1-(1-FS/H1)*e);return{h,k,px,py,f}};
  // microscope: the field turns round, bright and larger
  const LR=436,ring=off(S.paper(G.add(G.ellipse(0,0,LR+74),G.ellipse(0,0,LR)),{color:'#26334d',to:'#0d1426',lift:20,thick:12,plies:0,rich:false,rough:.3,rim:2,seed:180,paint:c=>{M.foil(c,-LR-80,-LR-80,2*LR+160,2*LR+160,{a:.4,angle:-48});M.cut(c,G.add(G.ellipse(0,0,LR+22),G.ellipse(0,0,LR)),{color:'#d9a441',to:'#7d4c14',lift:4,rim:1.4});M.lines(c,[...Array(72)].map((_,i)=>{const a=i/72*TAU,b=i%6===0;return[[(LR+32)*Math.cos(a),(LR+32)*Math.sin(a)],[(LR+(b?60:46))*Math.cos(a),(LR+(b?60:46))*Math.sin(a)]]}),{color:'#c5d2e2',w:3,a:.75})}})),lens=S.dyn((c,t,n)=>{const q=n.get('s1',t),r=(LR+66)*q;c.save();c.beginPath();c.rect(-700,-560,1400,1120);c.arc(0,0,r,TAU,0,true);c.clip();c.fillStyle='rgba(5,8,20,.97)';c.fillRect(-700,-560,1400,1120);c.restore();c.save();c.scale(q,q);cast(c,ring,[[2,16,26,.8],[1,6,10,.6]]);face(c,ring);c.restore();const g=c.createRadialGradient(0,0,LR*q*.66,0,0,LR*q);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(4,4,14,.55)');c.fillStyle=g;c.beginPath();c.arc(0,0,LR*q,0,7);c.fill()},{x:540,y:1008,order:28});
  lens.t0=mi-.16;lens.t1=EB+.3;lens.set(-1,{s1:2.1}).to(mi-.16,{s1:1},.42,'out').to(EB-.16,{s1:2.3},.4,'in');S.sfx(mi,'thud',.8);
  night.to(nd-.2,{v:.5},.5,'io').to(mi,{v:0},.35,'out').to(cut0+.4,{v:.34},.25,'out');lampF.to(mi,{v:1},.4,'out');FL.to(mi-.06,{s:1.2,x:556,y:962},.5,'out').to(mi+.45,{s:1.27,x:560,y:958},EB-mi-.6,'sine');
  ug.from(us0,{x:'+=560',y:'-=560'},.36,'out');S.sfx(us0,'slide',.5);us.buzz(cut0-.04,cut0+.60);chips.set(-1,{v:cut0});for(let i=0;i<7;i++)S.sfx(cut0+i*.08,'tick',.6);
  for(let i=0;i<6;i++)ug.to(cut0+i*.1,{x:O[3][0]+14+(i%2?26:-22),y:O[3][1]-6+(i%2?-10:12)},.1,'sine');
  [4,3,2,1,0].forEach((k,i)=>{const t=cut0+.03+i*.105;shelf[k].exit(t,{x:(i%2?-1:1)*90-60,y:70+i*8,rot:(i%2?-1:1)*24,s:.72,a:0},.24,'in')});S.sfx(cut0+.12,'tear',.7);
  lampF.to(cut0+.18,{o:.35},.12).to(cut0+.42,{o:1.15},.22,'back').to(cut0+.7,{o:1},.2);ug.to(cut0+.62,{x:O[3][0]+120,y:O[3][1]-130},.24,'io');S.sfx(cut0+.46,'pop',.8);
  // names on the two canals
  const l1=label('MB1',{x:0,y:0,size:40,z:30}),l2=label('MB2?',{x:0,y:0,size:40,z:30}),l3=S.tag('MB2',{x:0,y:0,size:44,color:'gold',ink:'night',lift:14,r:12,z:30});l1.set(-1,{x:O[0][0]-168,y:O[0][1]+62});l2.set(-1,{x:-212,y:28});l3.set(-1,{x:-196,y:34});FL.add(l1,l2,l3);
  l1.from(Zd+DZ-.12,{s:.5,a:0},.3,'back').sfx(Zd+DZ-.1,'pop',.4);l2.from(Zd+DZ+.12,{s:.5,a:0},.3,'back').sfx(Zd+DZ+.14,'pop',.4);l2.exit(cut0+.05,{a:0,y:'+=40',rot:-12},.2,'in');l3.from(cut0+.44,{s:.4,a:0},.3,'back');
  S.cam.to(Zd,{z:0,x:0,y:0},.6,'io').to(nd,{z:16},mi-nd,'sine');
  // out through the canal that was found
  const X0=EB-.16;FL.to(X0,{s:9,x:540-O[3][0]*9,y:1000-O[3][1]*9},.52,'in');FL.set(X0+.52,{a:0});l3.exit(X0,{a:0},.14,'in');l1.exit(mi-.1,{a:0,x:'-=60'},.2,'in');ug.exit(X0-.05,{x:'+=420',y:'-=460'},.25,'in');lampF.to(X0+.1,{o:2.4},.4,'in');
  H.set(mi+.25,{a:0});
  link(H,t=>{const z=zoomOut(t)||zoomIn(t);if(!z||t>mi+.3)return null;const w=E.in(clamp((t-(mi-.1))/.35));return{s:z.h*(1+.7*w),x:z.px,y:z.py,rot:0}});
  link(DR,t=>{const z=zoomOut(t)||(t>=Zd&&t<Zd+.9?zoomIn(t):null);return z&&{s:z.k,x:z.px-hx*z.k,y:z.py-hy*z.k}});
  link(FL,t=>{const z=t<Zd+DZ?zoomIn(t):null;return z&&{s:z.f,x:z.px-CX*z.f,y:z.py-CY*z.f}});
 }

 // ================= b8: inside the bone. Two roots, two lesions that close at the same pace; what was not looked at stays dashed =================
 if(on('bone')){
  const T0=B.b8.t0,EN=B.b9.t0,BN=S.group({x:540,y:1000,order:4});BN.bone=true;
  const mk=(x,y,sd,cv0)=>K.apex(S,{x,y,s:1.13,w:546,h:800,curve:cv0,fill:.7,lesion:84,seed:sd});
  const L=mk(-291,12,3,.30),R1=mk(291,-26,11,.24);
  // the septum between the two sockets closes the seam: dense bone with small marrow spaces
  const r=rng(17),SX=y=>Math.sin(y/88)*9+Math.sin(y/41+1)*4,sep=S.paper([[...[...Array(50)].map((_,i)=>{const y=-450+i*18.4;return[SX(y)-34-9*Math.sin(y/63),y]}),...[...Array(50)].map((_,i)=>{const y=452-i*18.4;return[SX(y)+33+10*Math.sin(y/57+2),y]})]],{color:'#f2dfb8',to:'#cda468',lift:14,thick:6,plies:0,rich:false,rough:1.4,px:0,py:0,z:5,seed:190,rim:1.4,paint:c=>{for(let i=0;i<24;i++){const y=-430+i*37+r()*12,x=SX(y)+(r()-.5)*26,w=5+r()*8;M.hole(c,G.blob(x,y,w,w*(1.2+r()*.9),{n:8,wob:.16,seed:200+i}),{color:'#6b3b23',to:'#4a2415',depth:5,lip:'rgba(255,246,220,.8)'})}}});
  const shade=S.dyn(c=>{const g=c.createRadialGradient(-20,60,120,0,20,720);g.addColorStop(0,'rgba(255,196,96,.20)');g.addColorStop(.38,'rgba(255,170,60,.04)');g.addColorStop(.62,'rgba(30,10,16,.26)');g.addColorStop(1,'rgba(8,6,20,.86)');c.fillStyle=g;c.fillRect(-700,-480,1400,960)},{z:6});
  // tags with the opening each group had
  const icon=(x,y,rr,nm)=>{const g=S.group({x,y,z:26}),d=S.dyn(c=>{c.scale(1.72,1.72);const q=mini()[0];cast(c,q,[[1,5,9,.7],[0,2,3,.6]]);face(c,q);pit(c,rr,0)},{x:0,y:0}),t=label(nm,{x:0,y:102,size:40,z:2});g.add(d,t);return{g,d,t}};
  const iA=icon(-291,-264,CONS,'Smaller'),iB=icon(291,-278,TRAD-6,'Traditional');
  // nobody had a ninja opening: an empty dashed ring. Nobody compared fractures: dashed lines that end in a question
  const ringP=[...Array(73)].map((_,i)=>{const a=i/72*TAU-Math.PI/2;return[98*Math.cos(a),98*Math.sin(a)]}),NG=S.group({x:0,y:138,z:30}),hole=S.paper(G.ellipse(0,0,108),{color:'#16243f',to:'#0a1226',lift:18,thick:5,plies:0,rich:false,seed:191,paint:c=>M.hole(c,G.ellipse(0,0,84),{color:'#0c1428',to:'#18274a',depth:9,lip:'rgba(140,170,220,.4)'})}),rg=dashed(ringP,{w:10,on:26,gap:15.1,z:2}),zero=S.text('0',{x:0,y:-20,size:120,color:'enamel',lift:7,z:3}),nn=S.text('ninja',{x:0,y:48,size:38,color:'enamel',lift:3,z:3});NG.add(hole,rg,zero,nn);
  const ckA=[[-238,212],[-252,164],[-228,122],[-256,74],[-234,30],[-258,-14]],ckB=[[340,170],[326,124],[350,82],[322,34],[346,-10],[322,-48]],dA=dashed(ckA,{w:13,on:31,gap:18,z:12}),dB=dashed(ckB,{w:13,on:31,gap:18,z:12}),qA=quest({x:-254,y:-62,z:40}),qB=quest({x:322,y:-96,z:40});
  // we look out through a marrow space: its rim stands right in front of the lens, dark and out of focus
  const nb=noise1(61),rimP=[...Array(140)].map((_,i)=>{const a=i/140*TAU,C=Math.cos(a),D0=Math.sin(a),q=1/Math.pow(Math.pow(Math.abs(C)/500,3.4)+Math.pow(Math.abs(D0)/372,3.4),1/3.4)*(1+nb(i/140*9)*.05+.035*Math.sin(a*5+1));return[q*C+6,q*D0-4]}),win=G.add(G.rect(-800,-600,1600,1200),[smoothP(rimP,2)]),fg1=blurred(S.paper(win,{color:'#5d3a20',to:'#26140c',lift:0,plies:0,rich:false,px:0,py:0,seed:192,rim:3.4,paint:c=>{for(let k=1;k<=3;k++){const q=rimP.map(([x,y])=>[x*(1+k*.07),y*(1+k*.075)]);M.lines(c,[[...q,q[0]]],{color:'#c08a50',w:5-k,a:.5/k})}const g=c.createRadialGradient(0,0,430,0,0,760);g.addColorStop(0,'rgba(255,190,110,.20)');g.addColorStop(.3,'rgba(20,8,8,.25)');g.addColorStop(1,'rgba(6,4,14,.9)');c.fillStyle=g;c.fillRect(-800,-600,1600,1200)}}),7,{x:0,y:0,z:86,seed:192});
  BN.add(L,R1,sep,shade,dA,dB,qA,qB,iA.g,iB.g,NG,fg1);BN.set(-1,{a:0}).set(T0+.02,{a:1});BN.t1=EN+.8;
  const co=at('b8','cohort'),he=at('b8','healing'),di=at('b8','difference'),sm=at('b8','smaller'),op=at('b8','openings.'),no=at('b8','None'),nj=at('b8','ninja,'),fr=at('b8','fractures'),cp=at('b8','compared.');
  // we burst out of the canal into the light, then the bone settles into place
  const flash=S.dyn((c,t,n)=>{const v=n.get('v',t);if(v<=0)return;const g=c.createRadialGradient(0,0,60,0,0,760);g.addColorStop(0,`rgba(255,250,226,${v})`);g.addColorStop(.45,`rgba(255,214,110,${v})`);g.addColorStop(1,`rgba(214,128,30,${Math.min(1,v*1.1)})`);c.fillStyle=g;c.fillRect(-700,-460,1400,920)},{x:540,y:1000,order:34});flash.set(-1,{v:0}).to(T0-.10,{v:1},.22,'in').to(T0+.14,{v:0},.55,'out');flash.t1=T0+1;
  BN.set(-1,{s:1.5}).to(T0+.05,{s:1},.95,'out');
  for(const[q,t]of[[iA,co-.12],[iB,co+.06]]){q.g.from(t,{y:'-=330'},.46,'back');S.sfx(t+.2,'tap',.5)}
  // both lesions close together, bone comes back behind them
  for(const q of[L,R1])q.parts.lesion.to(he-.1,{s:.66},di-he+.1,'io').to(di+.02,{s:.30},op-di+.25,'io');S.sfx(he,'slide',.35).sfx(op,'tap',.4);
  iA.g.to(sm-.05,{s:1.12},.18,'out').to(sm+.2,{s:1},.4,'io');
  NG.from(no-.1,{s:.3,a:0},.42,'back');S.sfx(no,'pop',.7);rg.to(no+.02,{v:1},nj-no+.1,'sine');zero.from(no+.12,{s:.4,a:0},.3,'back');nn.from(nj-.1,{a:0,y:'+=20'},.3,'out');
  const te=lerp(fr,cp,.72);for(const d of[dA,dB])d.to(fr-.05,{v:1},te-fr,'sine');for(let i=0;i<5;i++)S.sfx(fr+i*(te-fr)/5,'tick',.35);
  qA.from(te-.06,{s:.2,rot:-40},.4,'back');qB.from(te+.05,{s:.2,rot:40},.4,'back');S.sfx(te,'pop',.7);
  S.cam.to(T0,{x:0,y:0,z:0},.6,'io').to(co,{z:36,x:-8},he-co+.9,'sine').to(no-.1,{z:66,x:6,y:10},EN-no-.3,'sine')}

 // ================= b9: back up the canal to the chair. The canals set the size: each light pushes the blades back until all four are in view =================
 if(on('end')){
  const T0=B.b9.t0,ca=at('b9','canals'),st=at('b9','set'),si=at('b9','size.'),sv=at('b9','Save'),de=at('b9','dentin,'),op=at('b9','open'),en=at('b9','enough'),fi=at('b9','find'),cl=at('b9','clean'),al=at('b9','all.');
  const Z0=T0-.30,ZD=1.0,HX=486,HY=1010,HS1=.95,OPEN=208;
  // the camera leaves the bone through the opening it came in by
  H.set(Z0-.02,{a:1,x:HX,y:HY,s:HS1,rot:0});dam.set(Z0-.02,{a:1});bowN.set(Z0-.02,{a:1});knob.set(Z0-.02,{a:1,k:0});
  tooth.set(Z0-.02,{thru:1,veil:0,r:NINJA,lit:0,warm:0,hold:0,rays:0,o0:0,o1:0,o2:0,o3:0,thr:0,water:0,fx:5,fy:-9}).set(Z0+ZD-.08,{thru:0}).to(Z0+ZD-.08,{lit:.8},.3,'out').to(Z0+ZD,{rays:.7},.4,'out');
  const pull=t=>{const u=(t-Z0)/ZD;if(u<-.06||u>=1)return null;const e=E.io(clamp(u)),h=Math.exp(lerp(Math.log(14),Math.log(HS1),e));return{h,px:lerp(540,HX,e),py:lerp(1000,HY,e),f:Math.min(1,.48*h)}};
  link(H,t=>{const z=pull(t);return z&&{s:z.h,x:z.px,y:z.py,rot:0}});
  if(on('bone')){const BN=S.nodes.find(n=>n.bone);if(BN)link(BN,t=>{const z=pull(t);return z&&z.f<1?{s:z.f,x:z.px,y:z.py}:null})}
  S.sfx(Z0,'whoosh',.9).sfx(Z0+ZD-.1,'snip',.7);
  // under the closed blades the four canals begin to shine; the blades give way step by step
  heroOver=(c,t)=>{const v=tooth.get('thr',t);if(v<=0)return;OR.forEach(([X,Y,q],i)=>{const u=clamp(v*1.6-[.2,.4,.6,0][i]);if(u<=0)return;halo(c,X,Y,q*4.4+30,u*.85);halo(c,X,Y,q*1.9+8,u)})};
  tooth.to(ca-.14,{thr:1},.5,'out').to(si-.1,{thr:0},.5,'io');S.sfx(ca,'pop',.4);
  const w1=st-.06,w3=si-.06,w2=(w1+w3)/2;[[w1,122,.18],[w2,166,.34],[w3,OPEN,.5]].forEach(([t,r,k],i)=>{tooth.to(t,{r},.26,'back');knob.to(t,{k},.26,'back');S.sfx(t+.06,i===2?'thud':'tick',i===2?.6:.8)});
  tooth.to(w1,{o3:.85},.2).to(w2,{o1:.85,o0:.85},.2).to(w3,{o2:.85},.2).to(w1,{lit:1},.5).to(w1,{rays:.25},.8).set(Z0,{dull:0}).to(w3,{dull:.8},.6,'io').to(sv,{lit:.86},.8);
  // the dentin that stays
  tooth.to(sv,{warm:1.2,hold:1},.8,'sine').to(op,{hold:.82},.7,'sine');S.sfx(sv,'whoosh',.3);
  // every canal in view: one after the other
  const seq=[0,1,2,3],f0=op+.1,f1=fi+.02;seq.forEach((k,i)=>{const t=lerp(f0,f1,i/3);tooth.to(t,{['o'+k]:1.7},.16,'out').to(t+.18,{['o'+k]:1.05},.4,'io');S.sfx(t,i===3?'pop':'tick',i===3?.9:.6)});
  // irrigant: a needle from the upper right, blue sheets that turn once round the chamber and run off down the canals
  const nw=noise1(41),whirlF=(x,y)=>{const q=Math.hypot(x,y),a=Math.atan2(y,x);return .5+.5*Math.sin(3*a+3.4*Math.log(q/26+1)*2+nw((x+y)/70)*.7)*(.35+.65*clamp(q/170))-.55*Math.exp(-((q/34)**2))},whirl=off(S.paper(G.ellipse(0,0,236),{color:'#1b4c96',to:'#143a78',lift:0,thick:0,rim:0,shadow:0,plies:0,rich:false,rough:0,res:1.1,seed:210,paint:c=>{relief(c,field(whirlF,-240,-240,240,240,4),[.16,.30,.44,.58,.72,.86],v=>{const k=ramp([[.16,'#225aa8'],[.44,'#3f82d0'],[.72,'#86b9ee'],[.86,'#dff0ff']],v);return[k,mix(k,'#1b4c96',.28)]},{lift:6,ease:4,rim:1.1,sh:.6,tex:.4})}}));
  heroFloor=(c,t,fx,fy)=>{const v=tooth.get('water',t);if(v<=0||v>=2)return;const rr=tooth.get('r',t),A=c.globalAlpha,lv=v>1?2-v:v,k=v>1?1-.55*(v-1):.6+.4*v;c.save();c.beginPath();c.arc(0,0,rr+6,0,7);c.clip();c.save();c.rotate(-t*2.6);c.scale(k*rr/224,k*rr/224);c.globalAlpha=A*.96*Math.min(1,lv*1.6);face(c,whirl);c.restore();c.globalAlpha=A;
   OR.forEach(([X,Y,q])=>{halo(c,X+fx,Y+fy,q*3.8,.95);c.fillStyle='rgba(255,246,206,.95)';c.beginPath();c.ellipse(X+fx,Y+fy,q*.72,q*.62,0,0,7);c.fill()});const g=c.createRadialGradient(rr*.12,rr*.18,rr*.5,0,0,rr*1.06);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(6,14,44,.72)');c.fillStyle=g;c.fillRect(-rr-9,-rr-9,2*rr+18,2*rr+18);c.restore()};
  tooth.to(cl-.08,{water:1},.3,'out').to(al-.05,{water:2},.45,'in');
  const nd=K.needle(S,{x:0,y:0,s:1.15,len:330}),ng=S.group({x:HX+34,y:HY-26,z:70,rot:52,order:24});ng.add(nd);if(nd.flow)nd.flow(cl-.1,al-.02);
  ng.from(cl-.48,{x:'+=560',y:'-=440'},.42,'out').to(cl,{x:'+=26',y:'+=20'},al-cl-.1,'sine').exit(al-.04,{x:'+=600',y:'-=470'},.4,'in');S.sfx(cl-.4,'slide',.5).sfx(cl,'drop',.7);
  seq.forEach(k=>tooth.to(al+.12,{['o'+k]:1.5},.14,'out').to(al+.27,{['o'+k]:1.15},.32,'io'));S.sfx(al+.12,'pop',.7);
  // two short labels, then everything stands still
  const a1=label('Dentin kept',{x:300,y:1262,size:42,z:20}),a2=label('Every canal in view',{x:372,y:698,size:42,z:20});a1.o.order=26;a2.o.order=26;
  a1.from(de-.02,{y:'+=60',s:.7,a:0},.36,'back').sfx(de,'tap',.5);a2.from(fi+.1,{y:'-=60',s:.7,a:0},.36,'back').sfx(fi+.14,'tap',.5);
  S.cam.to(Z0,{x:0,y:0,z:0},.8,'io').to(ca,{z:26},si-ca+.4,'sine').to(sv,{z:52,x:6},al-sv+.5,'sine')}
 S.coverAt=B.b1.t1-.12;S.coverCam={s:1.1,x:0,y:80};
};
