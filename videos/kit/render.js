// node kit/render.js <video-dir> [--stills]   Renders <dir>/index.html (data-duration seconds on .frame).
// --stills: one frame every 2 s into <dir>/out/contact.png for quick review. Default: <dir>/out/<name>.mp4 at 30 fps.
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
(async()=>{
 const dir=path.resolve(process.argv[2]),stills=process.argv.includes('--stills'),name=path.basename(dir),out=path.join(dir,'out');
 fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch();
 const open=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+dir+'/index.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);return p};
 const p0=await open();const D=+(await p0.evaluate(()=>document.querySelector('.frame').dataset.duration));
 const shot=async(p,t,opt)=>{await p.evaluate(t=>window.seek(t),t);return (await p.$('.frame')).screenshot(opt)};
 if(stills){
  const tmp=path.join(out,'stills');fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp);let i=0;
  for(let t=1;t<D;t+=2)await shot(p0,t,{path:path.join(tmp,String(i++).padStart(3,'0')+'.png')});
  execFileSync('ffmpeg',['-y','-loglevel','error','-i',path.join(tmp,'%03d.png'),'-vf',`scale=270:-1,tile=${Math.min(i,8)}x${Math.ceil(i/8)}:padding=6:color=gray`,'-frames:v','1',path.join(out,'contact.png')]);
  console.log('contact sheet:',path.join(out,'contact.png'),i,'frames, one every 2 s from t=1');
 }else{
  const fps=30,N=Math.round(D*fps),W=4,per=Math.ceil(N/W),segs=[];
  await Promise.all([...Array(W)].map(async(_,w)=>{
   const p=w?await open():p0,seg=path.join(out,`seg${w}.mp4`);segs[w]=seg;
   const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','medium',seg]);
   const done=new Promise(r=>ff.on('close',r));
   for(let i=w*per;i<Math.min(N,(w+1)*per);i++){const buf=await shot(p,i/fps,{type:'jpeg',quality:95});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
   ff.stdin.end();await done}));
  fs.writeFileSync(path.join(out,'list.txt'),segs.map(s=>`file '${s}'`).join('\n'));
  const mp4=path.join(out,name+'.mp4');
  execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',path.join(out,'list.txt'),'-c','copy','-movflags','+faststart',mp4]);
  segs.forEach(s=>fs.rmSync(s));fs.rmSync(path.join(out,'list.txt'));console.log('video:',mp4,D+'s');
 }
 await b.close()})();
