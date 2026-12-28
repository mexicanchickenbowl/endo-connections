const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:3500,height:2040},deviceScaleFactor:1});
await p.goto('file://'+__dirname+'/samples.html');await p.evaluate(()=>document.fonts.ready);
for(const id of['a','b','c'])await (await p.$('#'+id)).screenshot({path:__dirname+`/style-${id}.png`});
await p.screenshot({path:__dirname+'/compare.png'});await b.close()})()
