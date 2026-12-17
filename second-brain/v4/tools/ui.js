const {chromium}=require('playwright'),fs=require('fs');const S='/tmp/claude-0/s/675807547825/scratchpad/';
(async()=>{const dev=process.argv[2]||'desk',out=process.argv[3]||'ui',steps=JSON.parse(process.argv[4]||'[["open","saveeats"]]');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage(dev==='phone'?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:1440,height:860},deviceScaleFactor:1});
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(S+'t/package/build/three.min.js'),contentType:'application/javascript'}));
await p.route('**/postprocessing.min.js',r=>r.fulfill({body:fs.readFileSync(S+'pk/pp36/package/build/postprocessing.min.js'),contentType:'application/javascript'}));
await p.route('**/fonts.googleapis.com/**',r=>r.abort());
await p.route('**/city.txt',r=>r.fulfill({body:fs.readFileSync(S+'v4/city.txt'),contentType:'text/plain'}));
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('C',m.text())});
await p.goto('http://127.0.0.1:8765/v4/proto.html?fixed');await p.waitForFunction(()=>window.__v4&&__v4.frames()>3,null,{timeout:200000});
let k=0;for(const [a,arg] of steps){
 if(a==='open')await p.evaluate(id=>__v4.open(id),arg);
 if(a==='close')await p.evaluate(()=>__v4.close());
 if(a==='view')await p.evaluate(v=>__v4.set(__v4.VIEWS[v]),arg);
 if(a==='click')await p.click(arg);
 const f0=await p.evaluate(()=>__v4.frames());await p.waitForFunction(f=>__v4.frames()>f+(window.__v4.flying()?0:0)+14,f0,{timeout:200000}).catch(()=>{});
 await p.waitForFunction(()=>!__v4.flying(),null,{timeout:200000}).catch(()=>{});
 const f1=await p.evaluate(()=>__v4.frames());await p.waitForFunction(f=>__v4.frames()>f+6,f1,{timeout:100000}).catch(()=>{});
 const f=S+'v4/'+out+'-'+(k++)+'.png';await p.screenshot({path:f});console.log(f)}
await b.close()})();
