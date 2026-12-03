const fs = require('node:fs');
const WS = require('ws');
(async()=>{
 const target=await fetch('http://127.0.0.1:9335/json/new?about:blank',{method:'PUT'}).then(r=>r.json());
 const ws=new WS(target.webSocketDebuggerUrl);
 await new Promise(r=>ws.once('open',r));let id=0;const pending=new Map();const errors=[];
 ws.on('message',raw=>{const m=JSON.parse(raw);if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;pending.set(key,{resolve,reject});ws.send(JSON.stringify({id:key,method,params}));});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
 await send('Network.setBlockedURLs',{urls:['*firestore.googleapis.com*','*identitytoolkit.googleapis.com*','*securetoken.googleapis.com*']});
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.lab={lcp:0,cls:0,longTasks:[]};new PerformanceObserver(l=>l.getEntries().forEach(e=>window.lab.lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.lab.cls+=e.value})).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(e=>window.lab.longTasks.push(e.duration))).observe({type:'longtask',buffered:true});`});
 const results={method:'Production Express build; headless Chrome; Firebase blocked; no authentication or data writes',runs:[],errors};
 for(const scenario of ['cold','warm','mobile-throttled']){
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await send('Network.setCacheDisabled',{cacheDisabled:scenario!=='warm'});
  await send('Emulation.setCPUThrottlingRate',{rate:scenario==='mobile-throttled'?4:1});
  await send('Network.emulateNetworkConditions',{offline:false,latency:scenario==='mobile-throttled'?150:0,downloadThroughput:scenario==='mobile-throttled'?200000:-1,uploadThroughput:-1});
  await send('Page.navigate',{url:'http://127.0.0.1:'+(process.argv[2]||'4176')+'/'});await sleep(scenario==='mobile-throttled'?18000:6000);
  const metrics=await evaluate(`({...window.lab,js:performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.js')).map(r=>({url:r.name.split('/').pop(),transfer:r.transferSize})),images:performance.getEntriesByType('resource').filter(r=>/buffalo/.test(r.name)).map(r=>({url:r.name.split('/').pop(),transfer:r.transferSize})),ready:document.body.textContent.includes('Unwrap my invitation')})`);
  await send('HeapProfiler.collectGarbage');metrics.heap=(await send('Runtime.getHeapUsage')).usedSize;
  results.runs.push({scenario,...metrics});console.log(JSON.stringify({scenario,...metrics}));
 }
 await send('Emulation.setCPUThrottlingRate',{rate:1});await send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
 results.dialogCycles=[];
 for(let i=0;i<100;i++){
  await evaluate(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Admin Console');if(!b)throw Error('Admin button missing');b.click()})()`);for(let attempt=0;attempt<100;attempt++){if(await evaluate(`Boolean(document.querySelector('[aria-label="Close Console"]'))`))break;await sleep(100);}
  await evaluate(`(()=>{const b=document.querySelector('[aria-label="Close Console"]');if(!b)throw Error('Console failed to load');b.click()})()`);await sleep(150);
  if(i%20===19){await send('HeapProfiler.collectGarbage');results.dialogCycles.push({cycles:i+1,heap:(await send('Runtime.getHeapUsage')).usedSize,dom:await send('Memory.getDOMCounters')});}
 }
 fs.writeFileSync(process.cwd()+'/docs/performance-browser-'+(process.argv[3]||'optimized')+'.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results.dialogCycles));ws.close();await fetch('http://127.0.0.1:9335/json/close/'+target.id);
})().catch(e=>{console.error(e);process.exit(1)});
