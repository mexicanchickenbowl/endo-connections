const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2340,height:2040}});
await p.goto('file://'+__dirname+'/cutpaper.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
for(const id of['night','day'])await (await p.$('#'+id)).screenshot({path:__dirname+`/cutpaper-${id}.png`});
await p.screenshot({path:__dirname+'/cutpaper-compare.png'});await b.close()})()
