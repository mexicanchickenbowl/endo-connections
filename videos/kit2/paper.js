// Paper theatre engine. Every visible thing is a cut sheet of paper: rough edge, fibre, thickness, soft shadow, real depth.
// Coordinates are screen pixels (1080x1920, origin top left) as seen by the resting camera. See kit2/GUIDE.md.
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),path=require('path'),fs=require('fs');
const W=1080,H=1920,F=1700;
for(const[w,f]of[[500,'Medium'],[600,'SemiBold'],[700,'Bold'],[800,'ExtraBold']])GlobalFonts.registerFromPath(path.join(__dirname,'fonts',`InterDisplay-${f}.woff2`),'Int'+w);
const PAL={ink:'#0a1330',navy:'#14213f',navy2:'#1b3266',blue:'#2a54a0',blue2:'#3f73c4',sky:'#8fb3e6',pale:'#cfdff5',gold:'#f2bf47',gold2:'#d99a1f',amber:'#e08a2c',rust:'#b9561f',cream:'#f6efdd',white:'#fffdf6',tan:'#e6cf9f',
 // colours sampled from the current @natebrooksendo posts
 enamel:'#f4ecdc',dentin:'#e8c88c',pulp:'#c74a42',gum:'#d98892',bone:'#e4c38a',marrow:'#c29a5e',pdl:'#4b2a1f',green:'#7bcf82',yellow:'#f4c14e',orange:'#ef9149',red:'#e6565b',night:'#141b2c',purple:'#7857d6',bronze:'#8f5c22',steel:'#c9d3de'};
const hex=c=>{c=PAL[c]||c;return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16))};
const rgb=(a,o=1)=>`rgba(${a.map(v=>Math.round(Math.max(0,Math.min(255,v)))).join(',')},${o})`;
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const rng=s=>{let a=(s*2654435761)>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const noise1=seed=>{const r=rng(seed),v=[...Array(256)].map(()=>r()*2-1);return x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(v[i&255],v[(i+1)&255],u)}};

// ---------- easing ----------
const E={lin:t=>t,in:t=>t*t*t,out:t=>1-(1-t)**3,io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,sine:t=>.5-Math.cos(Math.PI*t)/2,expo:t=>t>=1?1:1-2**(-10*t),
 back:t=>1+2.2*(t-1)**3+1.2*(t-1)**2,soft:t=>1+1.7*(t-1)**3+.7*(t-1)**2,
 spring:t=>t>=1?1:1-Math.exp(-6.5*t)*Math.cos(9.5*t),bounce:t=>{const n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+.75;if(t<2.5/d)return n*(t-=2.25/d)*t+.9375;return n*(t-=2.625/d)*t+.984375}};

// ---------- shapes: an array of closed (or open) point lists ----------
function svg(d){ // M L H V C S Q T Z (upper and lower case)
 const tk=d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g),out=[];let i=0,c='',x=0,y=0,sx=0,sy=0,cur=null,lx=0,ly=0;
 const n=()=>+tk[i++];const cub=(x1,y1,x2,y2,x3,y3)=>{const L=Math.hypot(x1-x,y1-y)+Math.hypot(x2-x1,y2-y1)+Math.hypot(x3-x2,y3-y2),N=Math.max(3,Math.min(60,Math.round(L/7)));for(let k=1;k<=N;k++){const t=k/N,u=1-t;cur.push([u*u*u*x+3*u*u*t*x1+3*u*t*t*x2+t*t*t*x3,u*u*u*y+3*u*u*t*y1+3*u*t*t*y2+t*t*t*y3])}lx=x2;ly=y2;x=x3;y=y3};
 while(i<tk.length){if(/[a-zA-Z]/.test(tk[i]))c=tk[i++];const r=c===c.toLowerCase(),o=r?[x,y]:[0,0];
  switch(c.toUpperCase()){
   case'M':x=n()+o[0];y=n()+o[1];sx=x;sy=y;cur=[[x,y]];out.push(cur);c=r?'l':'L';lx=x;ly=y;break;
   case'L':x=n()+o[0];y=n()+o[1];cur.push([x,y]);lx=x;ly=y;break;
   case'H':x=n()+o[0];cur.push([x,y]);lx=x;ly=y;break;
   case'V':y=n()+o[1];cur.push([x,y]);lx=x;ly=y;break;
   case'C':{const a=[n()+o[0],n()+o[1],n()+o[0],n()+o[1],n()+o[0],n()+o[1]];cub(...a);break}
   case'S':{const a=[2*x-lx,2*y-ly,n()+o[0],n()+o[1],n()+o[0],n()+o[1]];cub(...a);break}
   case'Q':{const qx=n()+o[0],qy=n()+o[1],ex=n()+o[0],ey=n()+o[1];cub(x+2/3*(qx-x),y+2/3*(qy-y),ex+2/3*(qx-ex),ey+2/3*(qy-ey),ex,ey);lx=qx;ly=qy;break}
   case'Z':x=sx;y=sy;break;
   default:throw Error('svg path command '+c)}}
 return out}
const G={svg,
 poly:pts=>[pts],
 rect:(x,y,w,h,r=0)=>r?G.rrect(x,y,w,h,r):[[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]],
 rrect(x,y,w,h,r){r=Math.min(r,w/2,h/2);const p=[],c=[[x+w-r,y+r,-90],[x+w-r,y+h-r,0],[x+r,y+h-r,90],[x+r,y+r,180]];for(const[cx,cy,a]of c)for(let k=0;k<=8;k++){const q=(a+k*11.25)*Math.PI/180;p.push([cx+r*Math.cos(q),cy+r*Math.sin(q)])}return[p]},
 ellipse(cx,cy,rx,ry=rx,n=Math.max(24,Math.round((rx+ry)/4))){return[[...Array(n)].map((_,i)=>[cx+rx*Math.cos(i/n*2*Math.PI),cy+ry*Math.sin(i/n*2*Math.PI)])]},
 arc(cx,cy,r0,r1,a0,a1){const n=Math.max(6,Math.round(Math.abs(a1-a0)/4)),p=[];for(let i=0;i<=n;i++){const q=(a0+(a1-a0)*i/n)*Math.PI/180;p.push([cx+r1*Math.cos(q),cy+r1*Math.sin(q)])}for(let i=n;i>=0;i--){const q=(a0+(a1-a0)*i/n)*Math.PI/180;p.push([cx+r0*Math.cos(q),cy+r0*Math.sin(q)])}return[p]},
 star(cx,cy,r0,r1,n,rot=0){return[[...Array(n*2)].map((_,i)=>{const r=i%2?r0:r1,q=(i/(n*2)*360+rot-90)*Math.PI/180;return[cx+r*Math.cos(q),cy+r*Math.sin(q)]})]},
 blob(cx,cy,rx,ry=rx,{seed=1,amp=.12,lobes=5}={}){const r=rng(seed),h=[];for(let j=2;j<=lobes;j++)h.push([j,r()*6.283,(.6+r()*.8)/Math.pow(j,.8)]);const n=Math.max(48,Math.round((rx+ry)/5));return[[...Array(n)].map((_,i)=>{const a=i/n*2*Math.PI;let k=0;for(const[j,p,w]of h)k+=w*Math.sin(j*a+p);k=1+amp*k*.7;return[cx+rx*k*Math.cos(a),cy+ry*k*Math.sin(a)]})]},
 smooth(pts,closed=true){const n=pts.length,g=i=>closed?pts[(i+n)%n]:pts[clamp(i,0,n-1)],o=[],m=closed?n:n-1;for(let i=0;i<m;i++){const[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)],L=Math.max(3,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/7));for(let k=0;k<L;k++){const t=k/L,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}if(!closed)o.push(pts[n-1]);return[o]},
 // ribbon of paper along a line; w can be a number, [start,end], or f(t)
 strip(pts,w=20){const p=pts.length>2?G.smooth(pts,false)[0]:[...Array(12)].map((_,i)=>[lerp(pts[0][0],pts[1][0],i/11),lerp(pts[0][1],pts[1][1],i/11)]),n=p.length,wf=typeof w==='function'?w:Array.isArray(w)?t=>lerp(w[0],w[1],t):()=>w,a=[],b=[];for(let i=0;i<n;i++){const q=p[Math.max(0,i-1)],r=p[Math.min(n-1,i+1)],d=Math.hypot(r[0]-q[0],r[1]-q[1])||1,nx=-(r[1]-q[1])/d,ny=(r[0]-q[0])/d,h=wf(i/(n-1))/2;a.push([p[i][0]+nx*h,p[i][1]+ny*h]);b.unshift([p[i][0]-nx*h,p[i][1]-ny*h])}return[[...a,...b]]},
 // sheet covering everything below a wavy edge (or above it with up:true)
 hill(y,{amp=50,seed=1,waves=2.2,tilt=0,up=false,x0=-160,x1=1240}={}){const f=noise1(seed),p=[];for(let x=x0;x<=x1;x+=20){const u=(x-x0)/(x1-x0);p.push([x,y+tilt*(u-.5)+amp*(Math.sin(u*waves*Math.PI*2+seed*1.7)*.6+f(u*waves*2+seed)*.6)])}const e=up?-300:H+300;return[[...p,[x1,e],[x0,e]]]},
 tf(s,{x=0,y=0,s:k=1,sx=k,sy=k,rot=0}={}){const c=Math.cos(rot*Math.PI/180),q=Math.sin(rot*Math.PI/180);return s.map(p=>p.map(([a,b])=>[x+a*sx*c-b*sy*q,y+a*sx*q+b*sy*c]))},
 add:(...s)=>s.flat(1),              // several outlines on one sheet; overlaps become holes (even-odd)
 bbox(s){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of s)for(const[x,y]of p){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return{x:a,y:b,w:c-a,h:d-b}},
 offset(s,d){return s.map(p=>{const n=p.length;let A=0;for(let i=0;i<n;i++){const q=p[(i+1)%n];A+=p[i][0]*q[1]-q[0]*p[i][1]}const g=A>0?1:-1;return p.map((v,i)=>{const a=p[(i-1+n)%n],b=p[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[v[0]+g*(b[1]-a[1])/L*d,v[1]-g*(b[0]-a[0])/L*d]})})},
};
function roughen(s,amp,seed){if(!amp)return s;return s.map((p,k)=>{const f=noise1(seed*31+k*7+1),g=noise1(seed*17+k*3+2),o=[],n=p.length;let acc=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)continue;const m=Math.max(1,Math.round(L/9)),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;for(let j=0;j<m;j++){const t=j/m,s=acc+L*t,d=f(s/46)*amp+g(s/11)*amp*.32;o.push([lerp(a[0],b[0],t)+nx*d,lerp(a[1],b[1],t)+ny*d])}acc+=L}return o})}
const trace=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};

// ---------- paper texture ----------
const TEX=(()=>{const n=512,c=createCanvas(n,n),x=c.getContext('2d'),im=x.createImageData(n,n),r=rng(5),lat=s=>{const q=[...Array(s*s)].map(()=>r());return(u,v)=>{const X=u*s,Y=v*s,i=Math.floor(X),j=Math.floor(Y),a=X-i,b=Y-j,h=(p,q2)=>q[((p%s)+s)%s+(((q2%s)+s)%s)*s],su=a*a*(3-2*a),sv=b*b*(3-2*b);return lerp(lerp(h(i,j),h(i+1,j),su),lerp(h(i,j+1),h(i+1,j+1),su),sv)}},L=[lat(5),lat(17),lat(61),lat(170)];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n,k=(L[0](u,v)-.5)*.26+(L[1](u,v)-.5)*.10+(L[2](u,v)-.5)*.13+(L[3](u,v)-.5)*.42+(r()-.5)*.55,o=(j*n+i)*4,b=k>0?255:0;im.data[o]=im.data[o+1]=im.data[o+2]=b;im.data[o+3]=Math.min(255,Math.abs(k)*150)}
 x.putImageData(im,0,0);x.lineWidth=1;for(let i=0;i<900;i++){const a=r()*6.28,X=r()*n,Y=r()*n,l=6+r()*20;x.strokeStyle=r()>.5?'rgba(255,255,255,.10)':'rgba(0,0,0,.08)';x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a)*l*.5+r()*6,Y+Math.sin(a)*l*.5+r()*6,X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke()}
 return c})();
let RICH=null; // set at the end of the file: stacked edges and materials, see material.js
const LV=[5,14,34]; // shadow softness levels in px
let SEED=1;
function finish(mask,cw,ch,o,res,texAt=[0,0],shp=null){ // mask canvas (white alpha) -> lit paper face + shadow set
 const face=createCanvas(cw,ch),c=face.getContext('2d'),th=(o.thick??3)*res,col=o.color||'cream';
 const sil=(clr,dx,dy)=>{const t=createCanvas(cw,ch),q=t.getContext('2d');q.drawImage(mask,dx,dy);q.globalCompositeOperation='source-in';q.fillStyle=clr;q.fillRect(0,0,cw,ch);return t};
 if(th>.5){const edge=sil(mix(col,o.edge||'ink',o.edge?.0+1:.34),0,0);for(let i=th;i>0;i-=1)c.drawImage(edge,i*.45,i)}
 const f=createCanvas(cw,ch),x=f.getContext('2d');
 if(o.print){x.drawImage(mask,0,0)}
 else{x.drawImage(mask,0,0);x.globalCompositeOperation='source-in';if(o.to){const g=x.createLinearGradient(0,0,(o.gx??.2)*cw,ch);g.addColorStop(0,PAL[col]||col);g.addColorStop(1,PAL[o.to]||o.to);x.fillStyle=g}else x.fillStyle=PAL[col]||col;x.fillRect(0,0,cw,ch)}
 x.globalCompositeOperation='source-atop';
 if(o.paint){x.save();o.paint(x,res);x.restore();x.globalCompositeOperation='source-atop'}
 if(shp&&RICH&&o.rich!==false&&(o.rough!==0||o.rich)){x.setTransform(1,0,0,1,0,0);RICH(x,{...shp,res,o:shp.o,cw,ch});x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-atop'}
 const lit=o.lit??1,g=x.createLinearGradient(0,0,cw*.35,ch);g.addColorStop(0,`rgba(255,255,255,${.12*lit})`);g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,`rgba(4,10,34,${.17*lit})`);x.fillStyle=g;x.fillRect(0,0,cw,ch);
 {const q=hex(col),lum=(q[0]*.3+q[1]*.59+q[2]*.11)/255;x.globalAlpha=(o.tex??.6)*(lum<.2?.5:lum<.4?.75:lum>.8?.7:.9)}x.fillStyle=x.createPattern(TEX,'repeat');x.save();x.translate(...texAt);x.fillRect(-1024,-1024,cw+2048,ch+2048);x.restore();x.globalAlpha=1;
 const rim=(dx,dy,clr)=>{const t=createCanvas(cw,ch),q=t.getContext('2d');q.drawImage(mask,0,0);q.globalCompositeOperation='destination-out';q.drawImage(mask,dx,dy);q.globalCompositeOperation='source-in';q.fillStyle=clr;q.fillRect(0,0,cw,ch);return t};
 const e=(o.rim??1)*res;if(e>0){x.drawImage(rim(1.5*e,2*e,'rgba(255,255,255,.42)'),0,0);x.drawImage(rim(-1.2*e,-1.6*e,'rgba(4,10,34,.20)'),0,0)}
 c.drawImage(f,0,0);
 const sh=[];if(o.shadow!==0){const k=.25/res;for(const b of LV){const p=Math.ceil(b*3*.25),t=createCanvas(Math.ceil(cw*k)+p*2,Math.ceil(ch*k)+p*2),q=t.getContext('2d');q.filter=`blur(${b*.25}px)`;q.drawImage(mask,p,p,cw*k,ch*k);q.filter='none';q.globalCompositeOperation='source-in';q.fillStyle='#030920';q.fillRect(0,0,t.width,t.height);sh.push({c:t,p:p*4,w:t.width*4,h:t.height*4})}}
 return{face,sh}}
const LO=+(process.env.KIT_LO||1); // previews cut the paper at a lower resolution: a fraction of the memory and time
function bakeShape(shape,o){const b=G.bbox(shape),res=(o.res||(b.w*b.h>9e5?1:1.2))*LO,pad=10+(o.thick??3),cw=Math.ceil((b.w+pad*2)*res),ch=Math.ceil((b.h+pad*2)*res),s=roughen(shape,o.rough??1.4,o.seed||SEED++),m=createCanvas(cw,ch),c=m.getContext('2d');
 c.scale(res,res);c.translate(pad-b.x,pad-b.y);trace(c,s);c.fillStyle='#fff';c.fill('evenodd');
 const p=o.paint;const r=finish(m,cw,ch,{...o,paint:p&&((x,rs)=>{x.scale(rs,rs);x.translate(pad-b.x,pad-b.y);p(x,rs)})},res,[(-b.x*res)%512,(-b.y*res)%512],{s,b,pad,o});
 return{...r,x:b.x-pad,y:b.y-pad,w:cw/res,h:ch/res,b}}
const MEAS=createCanvas(8,8).getContext('2d');
const font=(sz,w=700)=>`${sz}px Int${w}`;
const measure=(t,sz,w=700,ls=0)=>{MEAS.font=font(sz,w);return MEAS.measureText(t).width+ls*[...t].length};
// where each glyph of a line goes: letters are kerned ("To", "We"), figures are not, because a tucked-in point made 7.1 read as 71
const adv=(l,sz,w=700,ls=0)=>{const g=[...l],X=[0];for(let i=1;i<g.length;i++){const a=measure(g[i-1],sz,w);X[i]=X[i-1]+a+ls+(/\d/.test(g[i-1]+g[i])?0:measure(g[i-1]+g[i],sz,w)-a-measure(g[i],sz,w))}return{X,w:g.length?X[g.length-1]+measure(g[g.length-1],sz,w)+ls:0}};
function bakeText(t,o){const res=(o.res||1.25)*LO,sz=o.size||100,lines=String(t).split('\n'),ls=(o.ls??-.028)*sz,lh=(o.lh??.98)*sz,wd=Math.max(...lines.map(l=>adv(l,sz,o.weight||700,ls).w)),pad=sz*.18+8,cw=Math.ceil((wd+pad*2)*res),ch=Math.ceil((lh*lines.length+sz*.3+pad*2)*res),m=createCanvas(cw,ch),c=m.getContext('2d');
 c.scale(res,res);c.font=font(sz,o.weight||700);c.fillStyle='#fff';c.textBaseline='alphabetic';
 const al=o.align||'center';lines.forEach((l,i)=>{let x=pad+(al==='center'?(wd-adv(l,sz,o.weight||700,ls).w)/2:al==='right'?wd-adv(l,sz,o.weight||700,ls).w:0);const X=adv(l,sz,o.weight||700,ls).X;[...l].forEach((g,k)=>c.fillText(g,x+X[k],pad+sz*.82+i*lh))});
 const r=finish(m,cw,ch,{color:'white',thick:Math.min(3,sz*.02),tex:.22,lit:.25,...o},res),hx=al==='center'?wd/2:al==='right'?wd:0,hh=lh*lines.length;
 return{...r,x:-hx-pad,y:-hh/2-pad,w:cw/res,h:ch/res,b:{x:-hx,y:-hh/2,w:wd,h:hh}}}
function wrap(t,sz,max,w=700,ls=0){const o=[];let l='';for(const k of t.split(' ')){const n=l?l+' '+k:k;if(measure(n,sz,w,ls)>max&&l){o.push(l);l=k}else l=n}o.push(l);return o}

// ---------- animation tracks ----------
const DEF={x:0,y:0,rot:0,s:1,sx:1,sy:1,a:1,z:0,lift:12,flip:0,fold:0,wipe:1,reveal:1,m:0,shade:0};
class Node{
 constructor(sc,o={}){this.sc=sc;this.k={};this.o=o;this.kids=null;this.t0=o.t0??-1e9;this.t1=o.t1??1e9;for(const p in DEF)if(o[p]!==undefined)this.k[p]=[{t:-1e9,d:0,a:o[p],b:o[p],e:E.lin}]}
 get(p,t){const q=this.k[p];if(!q)return DEF[p]??0;let r=q[0].b;for(const g of q){if(t<g.t)break;r=g.d&&t<g.t+g.d?lerp(g.a,g.b,g.e((t-g.t)/g.d)):g.b}return r}
 _seg(p,t,a,b,d,e){(this.k[p]=this.k[p]||[{t:-1e9,d:0,a:DEF[p]??0,b:DEF[p]??0,e:E.lin}]).push({t,d,a,b,e});this.k[p].sort((u,v)=>u.t-v.t)}
 _val(v,cur){return typeof v==='string'&&/^[+-]=/.test(v)?cur+(v[0]==='-'?-1:1)*+v.slice(2):v}
 // tween from the current value to new values
 to(t,props,d=.6,e='io'){e=E[e]||e;for(const p in props){const c=this.get(p,t);this._seg(p,t,c,this._val(props[p],c),d,e)}return this}
 // enter: hidden before t, then tween from these values to the resting values
 from(t,props,d=.7,e='soft'){e=E[e]||e;this.t0=t;for(const p in props){const c=this.get(p,t);this._seg(p,t,this._val(props[p],c),c,d,e)}return this}
 // leave: tween to these values, then hide
 exit(t,props={a:0},d=.4,e='in'){this.to(t,props,d,e);this.t1=t+d;return this}
 show(t){this.t0=t;return this} hide(t){this.t1=t;return this}
 set(t,props){for(const p in props)this._seg(p,t,0,props[p],0,E.lin);return this}
 sway(o){this.sw={rot:0,x:0,y:0,period:5,phase:0,...o};return this}
 sfx(t,name,g=1){this.sc.sfx(t,name,g);return this}
 add(...n){this.kids=this.kids||[];for(const c of n.flat()){if(c.parent)c.parent.kids=c.parent.kids.filter(x=>x!==c);else this.sc.nodes=this.sc.nodes.filter(x=>x!==c);c.parent=this;this.kids.push(c)}return this}
}
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];

class Scene{
 constructor({script,timing,dir}){this.W=W;this.H=H;this.script=script;this.T=timing;this.dir=dir;this.dur=timing.duration;this.nodes=[];this.sf=[];this.B={};this.G=G;this.E=E;this.PAL=PAL;this.mix=mix;this.seed=1;this.hl={};this.opts={};
  timing.beats.forEach((b,i)=>{this.B[b.id]={...b,...script.beats[i],words:b.words,i,end:timing.beats[i+1]?.t0??timing.duration}});
  this.cam=new Node(this,{});this.cam.k={};this.cam.camera=true;this.light=new Node(this,{});this.light.k={};this.coverAt=null}
 // time a word is spoken in a beat: at('b3','sixty') ; n picks a later repeat; pct = position if the word is not found
 at(b,w,n=0){const q=this.B[b];if(!q)throw Error('no beat '+b);if(w===undefined)return q.t0;const c=s=>s.toLowerCase().replace(/[^a-z0-9%.]/g,'').replace(/\.$/,''),h=q.words.filter(x=>c(x.w)===c(String(w)));if(!h[n]){const p=q.words.filter(x=>c(x.w).startsWith(c(String(w))));if(!p[n])throw Error(`at('${b}','${w}',${n}): word not in "${q.say}"`);return p[n].t0}return h[n].t0}
 sfx(t,name,g=1){this.sf.push({t:+t.toFixed(3),name,g});return this}
 _n(n){this.nodes.push(n);return n}
 paper(shape,o={}){if(typeof shape==='string')shape=G.svg(shape);const n=this._n(new Node(this,o));n.shape=shape;const b=G.bbox(shape);n.px=o.px??b.x+b.w/2;n.py=o.py??b.y+b.h/2;o.seed=o.seed||SEED++;n.bake=()=>n.sp||(n.sp=bakeShape(shape,o));return n}
 morph(a,b,o={}){const n=this.paper(a,o),steps=o.steps||28,ra=resample(a[0],180),rb=align(ra,resample(b[0],180)),cache={};n.bakeAt=m=>{const i=Math.round(clamp(m)*steps),t=i/steps;return cache[i]||(cache[i]=bakeShape([ra.map((p,j)=>[lerp(p[0],rb[j][0],t),lerp(p[1],rb[j][1],t)])],o))};return n}
 text(t,o={}){const n=this._n(new Node(this,{lift:7,...o}));n.px=n.py=0;n.txt=String(t);n.bake=()=>n.sp||(n.sp=bakeText(t,o));return n}
 // paper label with printed text; sub is a smaller second line
 tag(t,o={}){const sz=o.size||40,sub=o.sub,ss=sz*.7,col=o.color||'gold',ink=o.ink||(['navy','navy2','blue','ink','blue2','rust','night','pulp','pdl','purple'].includes(col)?'enamel':'night'),ls=String(t).split('\n'),w=Math.max(...ls.map(l=>measure(l,sz,700)),sub?measure(sub,ss,600):0)+sz*1.25,h=ls.length*sz*1.06+(sub?ss*1.2:0)+sz*.62;
  const al=o.align||'center',x=al==='left'?0:al==='right'?-w:-w/2;return this.paper(G.rrect(x,-h/2,w,h,o.r??(ls.length+(sub?1:0)>1?sz*.5:h/2)),{lift:9,rough:.5,thick:2,...o,color:col,px:0,py:0,paint:c=>{c.fillStyle=PAL[ink]||ink;c.textBaseline='alphabetic';c.textAlign='center';c.font=font(sz,700);ls.forEach((l,i)=>c.fillText(l,x+w/2,-h/2+sz*.31+sz*.82+i*sz*1.06));if(sub){c.font=font(ss,600);c.globalAlpha=.86;c.fillText(sub,x+w/2,-h/2+sz*.31+ls.length*sz*1.06+ss*.9)}}})}
 // number that counts up in cut paper; animate prop v
 counter(o={}){const n=this._n(new Node(this,{lift:8,...o}));n.px=n.py=0;const c={};n.k.v=[{t:-1e9,d:0,a:o.from??0,b:o.from??0,e:E.lin}];n.bakeV=v=>{const s=(o.prefix||'')+v.toFixed(o.dp||0)+(o.suffix||'');return c[s]||(c[s]=bakeText(s,o))};
  // a counter never shows an in-between value: a paused frame must not state a number that is not in the source
  n.to=function(t,props,d,e){if(props&&'v' in props){const{v,...rest}=props;if(!this._v1&&typeof v==='number'){this._v1=1;this.k.v[0].a=this.k.v[0].b=v}Node.prototype.to.call(this,t,{v},.001,'lin');return Object.keys(rest).length?Node.prototype.to.call(this,t,rest,d,e):this}return Node.prototype.to.call(this,t,props,d,e)};return n}
 group(o={}){const n=this._n(new Node(this,o));n.kids=[];n.px=o.px??0;n.py=o.py??0;return n}
 glow(o={}){const n=this._n(new Node(this,{x:540,y:900,...o}));n.px=n.py=0;const r=o.r||400,cv=createCanvas(256,256),c=cv.getContext('2d'),g=c.createRadialGradient(128,128,0,128,128,128),q=hex(o.color||'gold');g.addColorStop(0,rgb(q,.95));g.addColorStop(.35,rgb(q,.45));g.addColorStop(.7,rgb(q,.12));g.addColorStop(1,rgb(q,0));c.fillStyle=g;c.fillRect(0,0,256,256);n.draw=(x)=>{x.globalCompositeOperation=o.blend||'screen';x.drawImage(cv,-r,-r,2*r,2*r);x.globalCompositeOperation='source-over'};return n}
 // free drawing in local coordinates: fn(ctx, t, node)
 dyn(fn,o={}){const n=this._n(new Node(this,o));n.px=o.px??0;n.py=o.py??0;n.draw=fn;return n}
 headline(b,o){this.hl[b]={...(this.hl[b]||{}),...o};return this}

 _sprite(ctx,n,t,A){const m=n.bakeAt?n.bakeAt(n.get('m',t)):n.bakeV?n.bakeV(n.get('v',t)):n.bake(),wipe=n.get('wipe',t),rev=n.get('reveal',t);if(wipe<=0||rev<=0)return;
  const lift=n.get('lift',t),S=n._scr,flip=n.get('flip',t),fold=n.get('fold',t),la=this._la,ds=lift*1.05;
  let face=m.face,clip=null;const dir=n.o.dir||'up';
  if(wipe<1){const b=m;clip=dir==='up'?[b.x,b.y+b.h*(1-wipe),b.w,b.h*wipe+99]:dir==='down'?[b.x,b.y,b.w,b.h*wipe]:dir==='right'?[b.x,b.y,b.w*wipe,b.h+99]:[b.x+b.w*(1-wipe),b.y,b.w*wipe+99,b.h+99]}
  if(rev<1&&n.o.along){const p=n.o.along.length>2?G.smooth(n.o.along,false)[0]:n.o.along,L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=L[L.length-1]*rev,cv=n._tc||(n._tc=createCanvas(m.face.width,m.face.height)),c=cv.getContext('2d');c.globalCompositeOperation='source-over';c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);const r=m.face.width/m.w;c.setTransform(r,0,0,r,-m.x*r,-m.y*r);c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++){if(L[i]<=T)c.lineTo(...p[i]);else{const u=(T-L[i-1])/(L[i]-L[i-1]);c.lineTo(lerp(p[i-1][0],p[i][0],u),lerp(p[i-1][1],p[i][1],u));break}}c.lineWidth=n.o.alongW||80;c.lineCap=n.o.cap||'butt';c.lineJoin='round';c.strokeStyle='#fff';c.stroke();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-in';c.drawImage(m.face,0,0);face=cv}
  if(m.sh.length&&lift>0&&!(rev<1)){const q=clamp(Math.log2(Math.max(1,lift)/5)/1.35,0,1.999),so=n.o.sh??.62,live=n.bakeAt||n.bakeV,key=Math.round(q*16)+'/'+so,still=!live&&m._lk===key;m._lk=key;
   const hole=!live&&!clip&&A>=.999?(m.hole===undefined?(m.hole=holeOf(m)):m.hole):null;
   const put=(s,ox,oy,al)=>{ctx.save();if(hole){ctx.setTransform(...S);ctx.beginPath();ctx.rect(m.x-600,m.y-600,m.w+1200,m.h+1200);ctx.rect(...hole);ctx.clip('evenodd')}const M=S.slice();M[4]+=ox;M[5]+=oy;ctx.setTransform(...M);if(clip){ctx.beginPath();ctx.rect(...clip);ctx.clip()}ctx.globalAlpha=al;ctx.drawImage(s.c,m.x-s.p,m.y-s.p,s.w,s.h);ctx.restore()};
   const X=Math.cos(la)*ds*this._z,Y=Math.sin(la)*ds*this._z;
   if(still)put((m.mix||(m.mix={}))[key]||(m.mix[key]=mixShadow(m,Math.round(q*16)/16,so)),X,Y,A);
   else{const i=Math.floor(q),u=q-i;for(const[j,al]of[[i,1-u],[i+1,u]])if(al>=.02)put(m.sh[j],X,Y,A*al*so)}
   put(m.sh[0],Math.cos(la)*2.5,Math.sin(la)*3,A*.32)}
  ctx.save();ctx.setTransform(...S);if(clip){ctx.beginPath();ctx.rect(...clip);ctx.clip()}ctx.globalAlpha=A;ctx.drawImage(face,m.x,m.y,m.w,m.h);
  const sd=n.get('shade',t)+Math.abs(Math.sin(flip*Math.PI/180))*.45+Math.abs(Math.sin(fold*Math.PI/180))*.4;
  if(sd>.02&&!n.bakeV&&!n.bakeAt){const k=n._dk||(n._dk=(()=>{const c=createCanvas(Math.ceil(m.face.width/2),Math.ceil(m.face.height/2)),x=c.getContext('2d');x.drawImage(m.face,0,0,c.width,c.height);x.globalCompositeOperation='source-in';x.fillStyle='#050c26';x.fillRect(0,0,c.width,c.height);return c})());ctx.globalAlpha=A*clamp(sd,0,.85);ctx.drawImage(k,m.x,m.y,m.w,m.h)}
  ctx.restore()}
 _node(ctx,n,t,P,A,Z){if(t<n.t0||t>=n.t1)return;const a=n.get('a',t)*A;if(a<=.004)return;
  let x=n.get('x',t),y=n.get('y',t),rot=n.get('rot',t);const s=n.get('s',t),w=n.sw;if(w){const q=Math.sin((t/w.period+w.phase)*2*Math.PI);rot+=w.rot*q;x+=w.x*q;y+=w.y*Math.cos((t/w.period+w.phase)*2*Math.PI)}
  const z=Z+n.get('z',t);let sx=n.get('sx',t)*s*Math.cos(n.get('flip',t)*Math.PI/180),sy=n.get('sy',t)*s*Math.cos(n.get('fold',t)*Math.PI/180);if(Math.abs(sx)<1e-3||Math.abs(sy)<1e-3)return;
  const c=Math.cos(rot*Math.PI/180),d=Math.sin(rot*Math.PI/180),L=mul([1,0,0,1,x+n.px,y+n.py],mul([c*sx,d*sx,-d*sy,c*sy,0,0],[1,0,0,1,-n.px,-n.py])),M=mul(P,L);
  if(n.kids){for(const k of n.kids)this._node(ctx,k,t,M,a,z);if(!n.shape)return}
  const rel=(F-z)/Math.max(200,F-z-this._cz),ps=F/Math.max(200,F-z-this._cz),S=mul([rel,0,0,rel,W/2-W/2*rel-this._cx*ps,H/2-H/2*rel-this._cy*ps],M);n._scr=mul(this._cr,S);
  if(n.draw){ctx.save();ctx.setTransform(...n._scr);ctx.globalAlpha=a;n.draw(ctx,t,n);ctx.restore();return}
  this._sprite(ctx,n,t,a)}
 render(ctx,t,opt={}){
  const c=this.cam,q=c.k,dx=Math.sin(t*.43)*7+Math.sin(t*.19+1)*6,dy=Math.sin(t*.31+2)*7;this._cx=(q.x?c.get('x',t):0)+dx;this._cy=(q.y?c.get('y',t):0)+dy;const zm=q.s?c.get('s',t):1;this._cz=(q.z?c.get('z',t):0)+Math.sin(t*.23)*10;this._z=zm;
  const r=(q.rot?c.get('rot',t):0)+Math.sin(t*.27)*.12,C=Math.cos(r*Math.PI/180)*zm,D=Math.sin(r*Math.PI/180)*zm;this._cr=mul([C,D,-D,C,W/2,H/2],[1,0,0,1,-W/2,-H/2]);
  this._la=(62+Math.sin(t*.21)*9)*Math.PI/180;
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#1c2436';ctx.fillRect(0,0,W,H);
  const L=this._sorted||(this._sorted=this.nodes.map((n,i)=>({n,i,o:n.o.order??n.get('z',0)})).sort((a,b)=>a.o-b.o||a.i-b.i).map(e=>e.n));
  if(opt.cover){const k={s:1.14,x:0,y:70,...(this.coverCam||{})};this._cr=mul([k.s,0,0,k.s,W/2*(1-k.s)+k.x,900*(1-k.s)+k.y],this._cr)}
  const cam=[this._cx,this._cy,this._cz,this._cr];
  // the pinned ground hides everything behind it: find its opaque edge and do not draw below that
  let gi=-1,gy=H;L.forEach((n,i)=>{if(!n.o.hud||n.kids||n.draw||n.bakeAt||n.bakeV||!n.bake||t<n.t0||t>=n.t1||n.get('a',t)<.999||n.get('wipe',t)<1||n.get('reveal',t)<1||n.get('rot',t)||n.sw||n.get('s',t)!==1||n.get('sx',t)!==1||n.get('sy',t)!==1||n.get('flip',t)||n.get('fold',t)||n.get('z',t))return;const m=n.bake();if(m.w<W)return;const y=n._gy??(n._gy=solidFrom(m,-n.get('x',t),W-n.get('x',t)));if(y==null)return;const Y=y+n.get('y',t);if(Y<gy&&m.y+m.h+n.get('y',t)>=H-1){gy=Y;gi=i}});
  let idx=-1;if(gi>=0&&!opt.cover){ctx.save();ctx.beginPath();ctx.rect(0,0,W,Math.ceil(gy)+2);ctx.clip()}
  for(const n of L){idx++;if(idx===gi&&!opt.cover)ctx.restore();if(opt.cover?n.sub:n.coverOnly)continue;if(n.o.hud){this._cx=this._cy=this._cz=0;this._cr=[1,0,0,1,0,0]}else[this._cx,this._cy,this._cz,this._cr]=cam;this._node(ctx,n,t,[1,0,0,1,0,0],1,0)}
  // light pool, vignette, film grain
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;const lx=360+Math.sin(t*.25)*90+(this.light.k.x?this.light.get('x',t):0),ly=520+Math.sin(t*.17+1)*70+(this.light.k.y?this.light.get('y',t):0);
  const B=this._lg||(this._lg=(()=>{const mk=(w,h,g0,st)=>{const c=createCanvas(w,h),q=c.getContext('2d'),g=q.createRadialGradient(...g0);for(const[o,k]of st)g.addColorStop(o,k);q.fillStyle=g;q.fillRect(0,0,w,h);return c};
   return{light:mk(2300,2300,[1150,1150,60,1150,1150,1150],[[0,'rgba(255,226,170,.12)'],[.5,'rgba(255,236,190,.04)'],[1,'rgba(255,236,190,0)']]),vig:mk(W,H,[540,900,620,540,960,1290],[[0,'rgba(3,8,30,0)'],[1,'rgba(6,8,20,.42)']])}})());
  ctx.globalCompositeOperation='screen';ctx.drawImage(B.light,Math.round(lx)-1150,Math.round(ly)-1150);ctx.globalCompositeOperation='source-over';ctx.drawImage(B.vig,0,0);
  ctx.globalAlpha=.07;ctx.translate(-(Math.floor(t*6)*137%256),-(Math.floor(t*6)*89%256));ctx.fillStyle=this._pt||(this._pt=ctx.createPattern(TEX,'repeat'));ctx.fillRect(0,0,W+256,H+256);ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1}
}
// the height below which a sprite is solid across x0..x1 (its own units), or null
function solidFrom(m,x0,x1){const f=m.face,r=f.width/m.w,c=createCanvas(200,400),x=c.getContext('2d');if(x0<m.x||x1>m.x+m.w)return null;x.drawImage(f,(x0-m.x)*r,0,(x1-x0)*r,f.height,0,0,200,400);const d=x.getImageData(0,0,200,400).data;let y=400;for(;y>0;y--){let ok=1;for(let i=0;i<200;i++)if(d[((y-1)*200+i)*4+3]<253){ok=0;break}if(!ok)break}return y>=399?null:m.y+(y+1.5)/400*m.h}
// the largest fully opaque rectangle of a sprite, in its own units: the shadow under it is never seen, so it is not drawn
function holeOf(m){if(m.w*m.h<4e4)return null;const n=40,c=createCanvas(n*4,n*4),x=c.getContext('2d');x.drawImage(m.face,0,0,n*4,n*4);const d=x.getImageData(0,0,n*4,n*4).data,ok=[...Array(n)].map((_,r)=>[...Array(n)].map((_,q)=>{for(let y=r*4;y<r*4+4;y++)for(let z=q*4;z<q*4+4;z++)if(d[(y*n*4+z)*4+3]<253)return 0;return 1}));
 let best=0,b=null;const h=Array(n).fill(0);for(let r=0;r<n;r++){for(let q=0;q<n;q++)h[q]=ok[r][q]?h[q]+1:0;for(let q=0;q<n;q++){let k=h[q];for(let w=q;w<n&&h[w];w++){k=Math.min(k,h[w]);const a=k*(w-q+1);if(a>best){best=a;b=[q,r-k+1,w-q+1,k]}}}}
 if(best<n*n*.06||b[2]<3||b[3]<3)return null;const u=m.w/n,v=m.h/n;return[m.x+(b[0]+.5)*u,m.y+(b[1]+.5)*v,(b[2]-1)*u,(b[3]-1)*v]}
// two blur levels blended once into one bitmap while the paper keeps the same height
function mixShadow(m,q,so){const i=Math.min(1,Math.floor(q)),u=q-i,L=[[m.sh[i],1-u],[m.sh[i+1],u]].filter(e=>e[1]>=.02),P=Math.max(...L.map(e=>e[0].p)),a=L[0][0],r=a.c.width/a.w,w=m.w+2*P,h=m.h+2*P,c=createCanvas(Math.ceil(w*r),Math.ceil(h*r)),x=c.getContext('2d');x.scale(c.width/w,c.height/h);for(const[s,al]of L){x.globalAlpha=al*so;x.drawImage(s.c,P-s.p,P-s.p,s.w,s.h)}return{c,p:P,w,h}}
function resample(p,n){const L=[0],q=[...p,p[0]];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const T=L[L.length-1],o=[];let j=1;for(let i=0;i<n;i++){const d=T*i/n;while(L[j]<d)j++;const u=(d-L[j-1])/((L[j]-L[j-1])||1);o.push([lerp(q[j-1][0],q[j][0],u),lerp(q[j-1][1],q[j][1],u)])}return o}
function align(a,b){const n=b.length;let best=0,bd=1e18,rev=false;for(const r of[false,true]){const c=r?[...b].reverse():b;for(let k=0;k<n;k+=3){let d=0;for(let i=0;i<n;i+=6){const q=c[(i+k)%n];d+=(a[i][0]-q[0])**2+(a[i][1]-q[1])**2}if(d<bd){bd=d;best=k;rev=r}}}const c=rev?[...b].reverse():b;return a.map((_,i)=>c[(i+best)%n])}
module.exports={Scene,Node,G,E,PAL,W,H,mix,rng,noise1,lerp,clamp,measure,adv,wrap,font,createCanvas,hex,rgb,TEX,roughen,trace};
if(process.env.KIT_RICH!=='0')RICH=require('./material.js').enrich;
