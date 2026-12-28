// Rich paper, baked once. Lit pieces, cut-outs, stacked sheets, vessels, lines and foil, drawn INSIDE a sprite's paint callback,
// plus enrich(), which gives every plain sheet cut by S.paper its own stacked edge and material. Nothing here costs time per frame.
// const M=require('../kit2/material.js')   c = paint context, shape = anything S.paper accepts (path string or lists of points)
const P=require('./paper.js');
const L=()=>P; // paper.js and this file load each other, so read its parts when they are needed
const col=v=>L().PAL[v]||v;
const sh=s=>typeof s==='string'?L().G.svg(s):s;
const K=c=>{const m=c.getTransform();return Math.hypot(m.a,m.b)||1};
const seedOf=s=>{let h=7;const p=s[0]||[];for(let i=0;i<p.length;i+=Math.max(1,p.length>>3))h=(h*31+Math.round(p[i][0]*3)+Math.round(p[i][1]*7))|0;return Math.abs(h)%9973+1};
const grainAlpha=(v,t=.6)=>{const q=L().hex(v),l=(q[0]*.3+q[1]*.59+q[2]*.11)/255;return t*(l<.2?.5:l<.4?.75:l>.8?.7:.9)};
const ramp=(c,b,a,z)=>{if(!z)return col(a);const g=c.createLinearGradient(b.x+b.w*.1,b.y,b.x+b.w*.35,b.y+b.h);g.addColorStop(0,col(a));g.addColorStop(1,col(z));return g};
const grain=(c,b,v,t,k)=>{c.save();c.globalAlpha*=grainAlpha(v,t);c.fillStyle=c.createPattern(L().TEX,'repeat');c.scale(1/k,1/k);c.fillRect(b.x*k-4,b.y*k-4,b.w*k+8,b.h*k+8);c.restore()};
// lit edge on the upper left, dark edge on the lower right, inside the current clip
const bevel=(c,s,e,hi=.5,lo=.34)=>{c.lineJoin='round';c.lineWidth=e*2;c.save();c.translate(e*.62,e*.8);L().trace(c,s);c.strokeStyle=`rgba(255,252,240,${hi})`;c.stroke();c.restore();c.save();c.translate(-e*.62,-e*.8);L().trace(c,s);c.strokeStyle=`rgba(4,9,30,${lo})`;c.stroke();c.restore()};

// one more piece of paper on top of what is already there
function cut(c,shape,o={}){const s0=sh(shape),s=L().roughen(s0,o.rough??.9,o.seed||seedOf(s0)),k=K(c),b=L().G.bbox(s),f=o.lift??6,v=o.color||'cream';if(!(b.w>0&&b.h>0))return;c.save();c.globalAlpha*=o.a??1;
 if(f>0){c.shadowColor=`rgba(3,8,28,${o.sh??.55})`;c.shadowBlur=f*1.5*k;c.shadowOffsetX=f*.5*k;c.shadowOffsetY=f*.8*k}
 c.fillStyle=ramp(c,b,v,o.to);L().trace(c,s);c.fill('evenodd');c.shadowColor='rgba(0,0,0,0)';c.shadowBlur=0;c.shadowOffsetX=c.shadowOffsetY=0;
 c.clip('evenodd');if(o.paint){c.save();o.paint(c);c.restore()}grain(c,b,v,o.tex??.55,k);const e=(o.rim??1)*Math.min(2.2,.5+Math.min(b.w,b.h)*.05);if(e>0)bevel(c,s,e);c.restore()}
// a cut-out: the darker sheet below, with the shadow of the edge falling into it
function hole(c,shape,o={}){const s0=sh(shape),s=L().roughen(s0,o.rough??.9,o.seed||seedOf(s0)),k=K(c),b=L().G.bbox(s),d=o.depth??10,v=o.color||'marrow';if(!(b.w>0&&b.h>0))return;c.save();c.globalAlpha*=o.a??1;L().trace(c,s);c.clip('evenodd');
 c.fillStyle=ramp(c,b,v,o.to);c.fillRect(b.x-2,b.y-2,b.w+4,b.h+4);if(o.paint){c.save();o.paint(c);c.restore()}grain(c,b,v,o.tex??.5,k);
 c.save();c.shadowColor=`rgba(2,5,20,${o.sh??.8})`;c.shadowBlur=d*1.3*k;c.shadowOffsetX=d*.45*k;c.shadowOffsetY=d*.75*k;c.fillStyle='#000';c.beginPath();const m=d*4+20;c.rect(b.x-m,b.y-m,b.w+2*m,b.h+2*m);for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.fill('evenodd');c.restore();
 const e=Math.min(2,.4+d*.13);c.save();c.translate(-e*.6,-e*.8);L().trace(c,s);c.lineWidth=e*1.7;c.strokeStyle=o.lip||'rgba(255,240,205,.42)';c.stroke();c.restore();c.restore()}
// canvas holding the shape cut back from its own edge by d units; res = pixels per unit
function eroded(s,b,d,res,pad=2){const w=Math.ceil((b.w+pad*2)*res),h=Math.ceil((b.h+pad*2)*res),m=L().createCanvas(Math.max(1,w),Math.max(1,h)),q=m.getContext('2d');q.scale(res,res);q.translate(pad-b.x,pad-b.y);q.fillStyle='#fff';L().trace(q,s);q.fill('evenodd');if(d>0){q.globalCompositeOperation='destination-out';q.lineWidth=2*d;q.lineJoin='round';q.strokeStyle='#fff';q.stroke()}return m}
const edgeOf=(m,dx,dy,clr)=>{const t=L().createCanvas(m.width,m.height),q=t.getContext('2d');q.drawImage(m,0,0);q.globalCompositeOperation='destination-out';q.drawImage(m,dx,dy);q.globalCompositeOperation='source-in';q.fillStyle=clr;q.fillRect(0,0,m.width,m.height);return t};
// n sheets stacked inside the shape, each cut `step` further in, like a relief map
function plies(c,shape,o={}){const s0=sh(shape),k=K(c),b=L().G.bbox(s0),n=o.n||3,st=o.step||14,f=o.lift??5,sd=o.seed||seedOf(s0),A=o.color||'cream',Z=o.to||L().mix(A,'white',.25),pad=2;
 for(let i=1;i<=n;i++){const s=L().roughen(s0,(o.rough??1.2)+i*.35,sd+i*13),m=eroded(s,b,st*(i-1+(o.first??1)),k,pad),v=n===1?A:L().mix(A,Z,(i-1)/(n-1)),q=m.getContext('2d');q.setTransform(1,0,0,1,0,0);
  const hi=edgeOf(m,1.5*k,1.9*k,'rgba(255,252,240,.55)'),lo=edgeOf(m,-1.2*k,-1.5*k,'rgba(4,9,30,.26)');q.globalCompositeOperation='source-in';const g=q.createLinearGradient(0,0,m.width*.3,m.height);g.addColorStop(0,L().mix(v,'white',.07));g.addColorStop(1,L().mix(v,'ink',.09));q.fillStyle=g;q.fillRect(0,0,m.width,m.height);q.globalCompositeOperation='source-atop';q.globalAlpha=grainAlpha(v,o.tex??.55);q.fillStyle=q.createPattern(L().TEX,'repeat');q.fillRect(0,0,m.width,m.height);q.globalAlpha=1;q.drawImage(hi,0,0);q.drawImage(lo,0,0);
  c.save();c.globalAlpha*=o.a??1;if(f>0){c.shadowColor=`rgba(3,8,28,${o.sh??.5})`;c.shadowBlur=f*1.5*k;c.shadowOffsetX=f*.5*k;c.shadowOffsetY=f*.8*k}c.drawImage(m,b.x-pad,b.y-pad,m.width/k,m.height/k);c.restore()}}
// fine lines; taper thins the end, emboss adds a light twin so the line looks pressed in
function lines(c,list,o={}){c.save();c.lineCap=c.lineJoin='round';const w=o.w??2,v=o.color||'#2a1a10';c.globalAlpha*=o.a??1;for(const p of list){if(p.length<2)continue;const go=(dx,dy,clr)=>{c.strokeStyle=c.fillStyle=clr;if(o.taper){const q=p.length>2?p:[p[0],[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2],p[1]],l=[],r=[];q.forEach((a,i)=>{const u=q[Math.max(0,i-1)],z=q[Math.min(q.length-1,i+1)],D=Math.hypot(z[0]-u[0],z[1]-u[1])||1,h=w/2*(1-(o.taper===true?.85:o.taper)*i/(q.length-1));l.push([a[0]-(z[1]-u[1])/D*h+dx,a[1]+(z[0]-u[0])/D*h+dy]);r.unshift([a[0]+(z[1]-u[1])/D*h+dx,a[1]-(z[0]-u[0])/D*h+dy])});L().trace(c,[[...l,...r]]);c.fill()}else{c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy));c.stroke()}};if(o.emboss)go(w*.5,w*.7,`rgba(255,250,235,${o.emboss===true?.5:o.emboss})`);go(0,0,col(v))}c.restore()}
// branching vessel or nerve: dir in degrees (90 = down). Draws shadow, body and a thin highlight
function vessels(c,o={}){const r=L().rng(o.seed||3),out=[],go=(x,y,a,len,w,n)=>{const p=[[x,y]],N=Math.max(4,Math.round(len/9));let d=a;const bend=(r()-.5)*(o.curl??.9);for(let i=0;i<N;i++){d+=(bend/N+(r()-.5)*.16)*57.3*.9;x+=Math.cos(d*Math.PI/180)*len/N;y+=Math.sin(d*Math.PI/180)*len/N;p.push([x,y]);if(n>0&&i>N*.25&&r()<(o.side??.16)){const g=r()>.5?1:-1;go(x,y,d+g*(28+r()*34)*(o.spread??1),len*(.36+r()*.26),w*.52,n-1)}}out.push([p,w]);if(n>0&&w>.7){const s=(18+r()*16)*(o.spread??1);go(x,y,d-s,len*(.55+r()*.2),w*.66,n-1);go(x,y,d+s,len*(.55+r()*.2),w*.62,n-1)}};
 go(o.from?.[0]??0,o.from?.[1]??0,o.dir??90,o.len||120,o.w||8,o.depth??4);out.sort((a,b)=>a[1]-b[1]);const k=K(c),v=o.color||'pulp';c.save();if(o.clip){L().trace(c,sh(o.clip));c.clip('evenodd')}c.globalAlpha*=o.a??1;
 c.save();if(o.lift!==0){c.shadowColor='rgba(20,4,10,.55)';c.shadowBlur=(o.lift??3)*1.4*k;c.shadowOffsetX=(o.lift??3)*.4*k;c.shadowOffsetY=(o.lift??3)*.7*k}for(const[p,w]of out)lines(c,[p],{color:v,w:Math.max(.8,w),taper:.42});c.restore();for(const[p,w]of out)if(w>1.6)lines(c,[p.map(([x,y])=>[x-w*.16,y-w*.2])],{color:o.hi||'rgba(255,236,214,.55)',w:Math.max(.6,w*.26),taper:.6});c.restore();return out}
// metal sheen over what is already painted
function foil(c,x,y,w,h,o={}){c.save();const a=(o.angle??-28)*Math.PI/180,R=Math.hypot(w,h)/2,X=x+w/2,Y=y+h/2,g=c.createLinearGradient(X-Math.cos(a)*R,Y-Math.sin(a)*R,X+Math.cos(a)*R,Y+Math.sin(a)*R),q=o.a??.5;const S=o.stops||[[0,0],[.12,.55],[.2,-.25],[.36,.1],[.46,.9],[.52,.2],[.66,-.4],[.8,.35],[.88,-.1],[1,.25]];for(const[t,v]of S)g.addColorStop(t,v>=0?`rgba(255,248,222,${(v*q).toFixed(3)})`:`rgba(70,36,4,${(-v*q).toFixed(3)})`);c.fillStyle=g;c.globalCompositeOperation='source-atop';c.fillRect(x,y,w,h);c.restore()}

// trabecular bone: a plate of real cut-out cells (Voronoi, thin struts), with a second, finer plate and the dark marrow space below.
// o: seed, pitch (cell size), strut, keep(p) which cells to cut, open 0-1 how much of the plate is cut, a
function cells(x0,y0,w,h,g,seed,{jit=.85,strut=14,ax=1,keep}={}){const r=L().rng(seed),lerp=L().lerp,nx=Math.ceil(w/g)+1,ny=Math.ceil(h/(g*ax))+1,S=[],out=[];for(let j=-1;j<=ny;j++)for(let i=-1;i<=nx;i++)S.push([x0+(i+.5+(r()-.5)*jit+(j&1?.3:0))*g,y0+(j+.5+(r()-.5)*jit)*g*ax]);
 for(const p of S){if(keep&&!keep(p))continue;let q=[[p[0]-2*g,p[1]-2*g],[p[0]+2*g,p[1]-2*g],[p[0]+2*g,p[1]+2*g],[p[0]-2*g,p[1]+2*g]];const st=strut*(.75+r()*.6);for(const o of S){const dx=o[0]-p[0],dy=o[1]-p[1],d=Math.hypot(dx,dy);if(!d||d>3.4*g)continue;const ux=dx/d,uy=dy/d,lim=d/2-st/2,f=v=>(v[0]-p[0])*ux+(v[1]-p[1])*uy-lim,n=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],fa=f(a),fb=f(b);if(fa<=0)n.push(a);if(fa*fb<0){const t=fa/(fa-fb);n.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}q=n;if(q.length<3)break}
  if(q.length<3)continue;for(let k=0;k<3;k++){const n=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];n.push([lerp(a[0],b[0],.25),lerp(a[1],b[1],.25)],[lerp(a[0],b[0],.75),lerp(a[1],b[1],.75)])}q=n}out.push({p,q})}return out}
function trabecle(c,shape,b,o={}){const sd=o.seed||5,m=Math.min(b.w,b.h),g=o.pitch||Math.max(34,Math.min(74,m/7)),N=L().noise1(sd),N2=L().noise1(sd+31),op=o.open??.72,ok=([x,y])=>.5+.5*(N(x/(g*3.3)+y/(g*8))*.7+N2(y/(g*2.9)-x/(g*9))*.7)>1-op&&(!o.keep||o.keep([x,y]));
 const up=cells(b.x-g,b.y-g,b.w+2*g,b.h+2*g,g,sd,{strut:g*(o.strut??.24),jit:.95,keep:ok}).map(q=>q.q);if(!up.length)return;const lo=cells(b.x-g,b.y-g,b.w+2*g,b.h+2*g,g*.74,sd+3,{strut:g*.17,jit:.95}).map(q=>q.q);
 c.save();L().trace(c,shape);c.clip('evenodd');hole(c,up,{color:o.mid||'#b7864b',to:o.mid2||'#8f6233',depth:g*.17,rough:0,a:o.a??.94,sh:.72,lip:'rgba(255,243,212,.55)',tex:.4,paint:x=>hole(x,lo,{color:o.deep||'#5b361b',to:'#3f2412',depth:g*.13,rough:0,sh:.7,lip:'rgba(255,222,165,.34)',tex:.3})});c.restore()}
// ---------- automatic finish for every plain sheet ----------
const KIND={bone:'bone',marrow:'bone',dentin:'dentin',enamel:'enamel',gum:'gum',pulp:'flesh',red:'flesh',gold:'metal',gold2:'metal',yellow:'metal',amber:'metal',bronze:'metal',steel:'steel',navy:'night',navy2:'night',night:'night',blue:'night',blue2:'night',ink:'night'};
let CLOUD=null;const cloud=()=>CLOUD||(CLOUD=(()=>{const n=256,c=P.createCanvas(n,n),x=c.getContext('2d'),im=x.createImageData(n,n),r=P.rng(91),W=[];for(let i=0;i<26;i++)W.push([Math.round(r()*7-3.5)*2*Math.PI/n,Math.round(r()*7-3.5)*2*Math.PI/n,r()*6.28,.5+r()]);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let v=0;for(const[a,b,p,w]of W)v+=w*Math.sin(a*i+b*j+p);v/=9;const o=(j*n+i)*4,h=v>0;im.data[o]=h?255:6;im.data[o+1]=h?244:10;im.data[o+2]=h?214:34;im.data[o+3]=Math.min(255,Math.abs(v)*150)}x.putImageData(im,0,0);return c})());
// f = face context at identity scale, everything already clipped by source-atop
function enrich(f,{s,b,pad,res,o,cw,ch}){const m=Math.min(b.w,b.h),R=L().rng((o.seed||1)*7+3),kind=KIND[o.color],plain=!o.paint;f.save();f.globalCompositeOperation='source-atop';
 // uneven colour, like hand-painted paper
 if(m>40){f.save();f.globalAlpha=(o.mottle??1)*(kind==='night'?.12:kind==='enamel'?.09:.15);f.fillStyle=f.createPattern(cloud(),'repeat');const q=Math.max(1.2,Math.min(4,m/170))*res;f.translate(R()*300,R()*300);f.scale(q,q);f.fillRect(-400,-400,cw/q+800,ch/q+800);f.restore()}
 f.save();f.scale(res,res);f.translate(pad-b.x,pad-b.y);const area=b.w*b.h;
 if(plain&&m>70&&o.grainy!==false){
  if(kind==='bone'&&m>150)trabecle(f,s,b,{seed:Math.floor(R()*9000)+1});
  else if(kind==='dentin'){const A=[],cx=b.x+b.w/2,n=Math.min(150,b.h/6.5);for(let i=0;i<n;i++){const Y=b.y+(i+.5)/n*b.h+(R()-.5)*3;for(const d of[-1,1]){const w=b.w*.62;A.push([[cx+d*6,Y],[cx+d*w*.35,Y-5-R()*3],[cx+d*w*.7,Y+3],[cx+d*w,Y-7-R()*4]])}}lines(f,A,{color:'#8a5a26',w:.9,a:.2});lines(f,A.map(p=>p.map(([x,y])=>[x,y+1.5])),{color:'#fff6dc',w:.8,a:.24})}
  else if(kind==='enamel'){const A=[],n=Math.min(90,b.h/9);for(let i=1;i<n;i++){const Y=b.y+i/n*b.h,p=[];for(let q=0;q<=10;q++){const u=q/10;p.push([b.x+u*b.w,Y-Math.sin(u*Math.PI)*b.h*.035+(R()-.5)*1.2])}A.push(p)}lines(f,A,{color:'#a98a58',w:1,a:.13});lines(f,A.map(p=>p.map(([x,y])=>[x,y+1.6])),{color:'#ffffff',w:1,a:.3})}
  else if(kind==='gum'||kind==='flesh'){const n=Math.min(900,area/130);for(let i=0;i<n;i++){const X=b.x+R()*b.w,Y=b.y+R()*b.h,q=1+R()*1.7;f.fillStyle='rgba(110,24,36,.20)';f.beginPath();f.ellipse(X,Y,q*1.3,q,0,0,7);f.fill();f.fillStyle='rgba(255,226,220,.26)';f.beginPath();f.ellipse(X+.9,Y+1.3,q,q*.7,0,0,7);f.fill()}const v=Math.min(7,Math.max(1,area/42000));for(let i=0;i<v;i++)vessels(f,{from:[b.x+R()*b.w,b.y+R()*b.h],dir:R()*360,len:m*.3,w:Math.min(5,m*.018),depth:3,seed:Math.floor(R()*999),color:kind==='gum'?'#a83c4c':'#7d1f26',a:.42,lift:1.2})}
  else if(kind==='metal'&&m>26)foil(f,b.x,b.y,b.w,b.h,{a:.3,angle:-34});
  else if(kind==='steel')foil(f,b.x,b.y,b.w,b.h,{a:.34,angle:-20});
 }
 f.restore();
 // stacked edge: the middle of the sheet is a second (and third) sheet laid on top, so painted content stays where it is
 const n=o.plies??((o.rim??1)<=0||(o.thick??3)<=0||m<84?0:o.paint?1:m<200?1:2);
 if(n>0){const k=res,st=o.step||Math.max(6,Math.min(17,m*.05));for(let i=1;i<=n;i++){const E=eroded(s,{x:b.x-pad,y:b.y-pad,w:b.w+2*pad,h:b.h+2*pad},o.paint?Math.min(9,st):st*(i===1?1:2.25),k,0),q=E.getContext('2d');const hi=edgeOf(E,1.5*k,2*k,'rgba(255,252,240,.5)'),lo=edgeOf(E,-1.2*k,-1.6*k,'rgba(4,9,30,.22)');q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-in';q.drawImage(f.canvas,0,0);q.globalCompositeOperation='source-atop';q.fillStyle=`rgba(255,246,222,${kind==='night'?.045:.07})`;q.fillRect(0,0,E.width,E.height);q.drawImage(hi,0,0);q.drawImage(lo,0,0);
   f.save();f.globalCompositeOperation='source-atop';f.shadowColor=`rgba(3,8,28,${kind==='night'?.6:.42})`;f.shadowBlur=6.5*k;f.shadowOffsetX=2.4*k;f.shadowOffsetY=4*k;f.drawImage(E,0,0);f.restore()}}
 f.restore()}
Object.assign(exports,{cut,hole,plies,lines,vessels,foil,enrich,eroded,cells,trabecle:(c,shape,o={})=>{const s=sh(shape);trabecle(c,s,L().G.bbox(s),o)}});
