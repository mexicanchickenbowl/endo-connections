// node kit2/render.js <dir> --sheet            contact sheet (one frame about every 1.5 s) -> out/sheet.jpg
// node kit2/render.js <dir> --at 1.2,3.4       full-size stills -> out/at-1.20.jpg ...
// node kit2/render.js <dir> --strip 4,5.2      12 consecutive moments between two times -> out/strip.jpg
// node kit2/render.js <dir> --cover            grid cover -> out/cover.jpg
// node kit2/render.js <dir>                    full video with sound -> out/<slug>.mp4 and out/cover.jpg
const fs=require('fs'),path=require('path'),{spawn,spawnSync,fork}=require('child_process');
if(!process.env.KIT_LO)process.env.KIT_LO=['--sheet','--strip'].some(a=>process.argv.includes(a))?'.45':process.argv.includes('--at')?'.7':'1';
const T=require('./theatre.js'),{createCanvas}=T;
const arg=n=>{const i=process.argv.indexOf(n);return i<0?null:process.argv[i+1]};
const dir=path.resolve(process.argv[2]),slug=path.basename(dir),out=path.join(dir,'out');fs.mkdirSync(out,{recursive:true});
// the machine is shared: at most 4 previews draw at once, and they are the first to go if memory runs out
try{fs.writeFileSync('/proc/self/oom_score_adj','700')}catch{}
// cores 0 and 1 belong to the narrators while KIT2 narration is running
if(fs.existsSync('/tmp/kit2-narrating'))spawnSync('taskset',['-acp',fs.readFileSync('/tmp/kit2-narrating','utf8').trim()||'2,3',''+process.pid]);
const preview=['--sheet','--at','--strip','--cover'].some(a=>process.argv.includes(a));
if(preview&&!process.env.KIT_PRI){const sd=path.join(require('os').tmpdir(),'kit2-slots');fs.mkdirSync(sd,{recursive:true});const nap=ms=>Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms),t0=Date.now();let slot;
 while(!slot&&Date.now()-t0<90000){for(let i=0;i<4&&!slot;i++){const f=path.join(sd,''+i);try{fs.writeFileSync(f,''+process.pid,{flag:'wx'});slot=f}catch{try{const p=+fs.readFileSync(f,'utf8');if(p)process.kill(p,0)}catch(e){if(e.code==='ESRCH')fs.rmSync(f,{force:true})}}}if(!slot)nap(120+Math.random()*120)}
 if(slot)process.on('exit',()=>fs.rmSync(slot,{force:true}))}
function load(cover){const J=f=>JSON.parse(fs.readFileSync(path.join(dir,f)));const script=J('script.json');let timing;const tf=path.join(dir,'timing.json');
 if(fs.existsSync(tf))timing=J('timing.json');else{ // estimate until the narration exists
  let t=.35;timing={estimated:true,beats:script.beats.map(b=>{const w=b.say.split(/\s+/),d=w.length/2.55+.25,t0=t,L=w.map(q=>q.length+3),S=L.reduce((a,c)=>a+c,0);let u=t0;const words=w.map((q,i)=>{const e=u+d*L[i]/S,r={w:q,t0:u,t1:e-.03};u=e;return r});t+=d+.28;return{id:b.id,t0,t1:t0+d,words}})};timing.duration=t+1.5}
 const S=new T.Scene({script,timing,dir});S.seed=+(slug.match(/\d+/)||[1])[0];require(path.join(dir,'scene.js'))(S,T);
 if(cover){const b0=script.beats[0].id;script.beats.forEach((b,i)=>{b.headline=i?null:(script.cover_headline||b.headline)});const o=S.hl[b0]||{};S.hl={...S.hl,[b0]:{...o,text:undefined,gold:undefined,sub:script.cover_sub||o.sub,off:false,y:(o.y??404)+32}};S._cover=true}
 S.furniture();return S}
function cover(){const S=load(true),c=createCanvas(1080,1920);S.render(c.getContext('2d'),S.coverAt??Math.max(1.4,S.T.beats[0].t1-.2),{cover:true});jpg(c,path.join(out,'cover.jpg'),93);console.log(path.join(out,'cover.jpg'))}
const jpg=(c,f,q=88)=>fs.writeFileSync(f,c.toBuffer('image/jpeg',q));
if(process.argv.includes('--worker')){process.exitCode=1;const S=load(),[a,b,seg]=[+arg('--a'),+arg('--b'),arg('--seg')],c=createCanvas(1080,1920),x=c.getContext('2d'),ff=spawn('ffmpeg',['-y','-loglevel','error','-threads','2','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-crf','19','-maxrate','9M','-bufsize','18M','-preset','veryfast',seg],{stdio:['pipe','inherit','inherit']});
 // sheets that have left the stage for good give their memory back, so several workers fit side by side
 const gone=[];(function walk(L,e){for(const n of L){const q=Math.min(e,n.t1??1e9);gone.push([n,q]);if(n.kids)walk(n.kids,q)}})(S.nodes,1e9);gone.sort((p,q)=>p[1]-q[1]);let gi=0;
 const sweep=t=>{let k=0;while(gi<gone.length&&gone[gi][1]<t-.2){const n=gone[gi++][0];if(n.sp){n.sp=null;k++}n._dk=null}if(k&&global.gc)global.gc()};
 (async()=>{for(let i=a;i<b;i++){if(i%15===0&&!process.env.KIT_KEEP)sweep(i/30);S.render(x,i/30);if(!ff.stdin.write(Buffer.from(c.data())))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();ff.on('close',(k,g)=>process.exit(g?1:k))})()}
else if(process.argv.includes('--cover'))cover();
else{const S=load(),mode=process.argv.includes('--sheet')?'sheet':arg('--at')?'at':arg('--strip')?'strip':'full';
 const grid=(ts,cols,w,f)=>{const h=Math.round(w*16/9),n=ts.length,g=createCanvas(cols*(w+8)+8,Math.ceil(n/cols)*(h+30)+8),q=g.getContext('2d'),kk=Math.min(1,w*1.7/1080),c=createCanvas(Math.round(1080*kk),Math.round(1920*kk)),x=c.getContext('2d');if(kk<1){const st=x.setTransform.bind(x);x.setTransform=(a,b,c,d,e,f)=>typeof a==='object'?st(a.a*kk,a.b*kk,a.c*kk,a.d*kk,a.e*kk,a.f*kk):st(a*kk,b*kk,c*kk,d*kk,e*kk,f*kk);x.resetTransform=()=>x.setTransform(1,0,0,1,0,0);const gt=x.getTransform.bind(x);x.getTransform=()=>{const m=gt();return{a:m.a/kk,b:m.b/kk,c:m.c/kk,d:m.d/kk,e:m.e/kk,f:m.f/kk}}}q.fillStyle='#777';q.fillRect(0,0,g.width,g.height);ts.forEach((t,i)=>{S.render(x,t);const X=8+(i%cols)*(w+8),Y=8+Math.floor(i/cols)*(h+30);q.drawImage(c,X,Y,w,h);q.fillStyle='#fff';q.font='20px Int700';q.fillText(t.toFixed(1)+' s  '+((S.T.beats.filter(b=>b.t0<=t).pop()||{}).id||''),X+4,Y+h+20)});jpg(g,f,86);console.log(f)};
 if(mode==='sheet'){const n=Math.min(40,Math.ceil(S.dur/1.5));grid([...Array(n)].map((_,i)=>+(i*S.dur/n+(i?.35:0)).toFixed(2)),8,240,path.join(out,'sheet.jpg'));console.log('duration',S.dur.toFixed(1),S.T.estimated?'(estimated timing, no narration yet)':'')}
 else if(mode==='at'){const c=createCanvas(1080,1920),x=c.getContext('2d');for(const t of arg('--at').split(',').map(Number)){S.render(x,t);const f=path.join(out,`at-${t.toFixed(2)}.jpg`);jpg(c,f);console.log(f)}}
 else if(mode==='strip'){const[a,b]=arg('--strip').split(',').map(Number);grid([...Array(12)].map((_,i)=>a+(b-a)*i/11),6,320,path.join(out,'strip.jpg'))}
 else(async()=>{const N=Math.round(S.dur*30),J=+(arg('--jobs')||4),t0=Date.now(),segs=[...Array(J)].map((_,i)=>path.join(out,`.seg${i}.mp4`));
  const r=await Promise.all(segs.map((s,i)=>new Promise(k=>fork(__filename,[dir,'--worker','--a',Math.floor(N*i/J),'--b',Math.floor(N*(i+1)/J),'--seg',s],{execArgv:['--expose-gc']}).on('exit',(c,g)=>k(c||g)))));if(r.some(Boolean))throw Error('worker failed');
  fs.writeFileSync(path.join(out,'.list'),segs.map(s=>`file '${s}'`).join('\n'));const silent=path.join(out,'.silent.mp4'),mp4=path.join(out,slug+'.mp4');
  spawnSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',path.join(out,'.list'),'-c','copy',silent],{stdio:'inherit'});
  fs.writeFileSync(path.join(out,'.sfx.json'),JSON.stringify({duration:S.dur,events:S.sf}));const wav=path.join(dir,'narration.flac');
  if(fs.existsSync(wav)){const m=spawnSync('/opt/tts/cb/bin/python',[path.join(__dirname,'mix.py'),dir],{stdio:'inherit'});if(m.status)throw Error('mix failed');spawnSync('ffmpeg',['-y','-loglevel','error','-i',silent,'-i',path.join(out,'.mix.wav'),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart','-t',S.dur.toFixed(2),mp4],{stdio:'inherit'})}
  else fs.renameSync(silent,mp4);
  cover();
  for(const f of[...segs,path.join(out,'.list'),silent,path.join(out,'.sfx.json'),path.join(out,'.mix.wav')])fs.rmSync(f,{force:true});const got=+spawnSync('ffprobe',['-v','error','-select_streams','v:0','-count_packets','-show_entries','stream=nb_read_packets','-of','csv=p=0',mp4]).stdout.toString().trim();if(got!==N){fs.rmSync(mp4,{force:true});throw Error(`${mp4}: ${got} frames, should be ${N}`)}console.log(mp4,S.dur.toFixed(1)+'s',Math.round((Date.now()-t0)/1000)+'s to render')})()}
