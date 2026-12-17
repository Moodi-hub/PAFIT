const {chromium}=require('playwright'),fs=require('fs');const S='/tmp/claude-0/s/675807547825/scratchpad/';
(async()=>{const dev=process.argv[2]||'desk';const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage(dev==='phone'?{viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720},deviceScaleFactor:1});
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(S+'t/package/build/three.min.js'),contentType:'application/javascript'}));
await p.route('**/postprocessing.min.js',r=>r.fulfill({body:fs.readFileSync(S+'pk/pp36/package/build/postprocessing.min.js'),contentType:'application/javascript'}));
await p.route('**/fonts.googleapis.com/**',r=>r.abort());
await p.route('**/city.txt',r=>r.fulfill({body:fs.readFileSync(S+'v4/city.txt'),contentType:'text/plain'}));
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8765/v4/proto.html');await p.waitForFunction(()=>window.__v4&&__v4.frames()>3,null,{timeout:200000});
for(const v of JSON.parse(process.argv[3]||'[0,4,8]')){const r=await p.evaluate(v=>{__v4.set(__v4.VIEWS[v]);__v4.bench(2);return [__v4.bench(4),__v4.bench(4,"raw"),__v4.big()]},v);console.log('view',v,JSON.stringify(r))}
await b.close()})();
