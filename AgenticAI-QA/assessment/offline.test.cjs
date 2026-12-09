const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const os=require('node:os');const {spawn}=require('node:child_process');const {DatabaseSync}=require('node:sqlite');const {scan,validateGraph}=require('../scripts/knowledge-graph');
const app=path.resolve(__dirname,'../applications/react-inventory-lab');
test('scan binds graph to actual application sources and rejects fabricated locations',()=>{
 const m=scan();assert(m.files.some(f=>f.file==='src/main.tsx'));assert(m.files.some(f=>f.file==='database/schema.sql'));assert(!m.files.some(f=>f.file.includes('README')));
 const ev={file:'src/main.tsx',start:1,end:1};const kinds=['Application','Page','API','Table','BusinessRule'];const nodes=kinds.map((kind,i)=>({id:'n'+i,kind,summary:'validation fixture only',evidence:ev}));const edges=nodes.slice(1).map(n=>({from:'n0',to:n.id,type:'CONTAINS',evidence:ev}));const g={revision:m.revision,nodes,edges};assert.equal(validateGraph(g).nodes.length,5);assert.throws(()=>validateGraph({...g,revision:'stale'}),/revision/);assert.throws(()=>validateGraph({...g,nodes:[{...nodes[0],evidence:{...ev,end:999999}},...nodes.slice(1)]}),/source lines/);assert.throws(()=>validateGraph({...g,edges:[{...edges[0],type:'DROP'},...edges.slice(1)]}),/Invalid edge/);
});
test('real inventory API and SQLite business transaction (no UI, no AI)',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'inventory-assessment-'));const dbPath=path.join(dir,'inventory.db');const net=require('node:net');const listener=net.createServer();await new Promise(r=>listener.listen(0,'127.0.0.1',r));const port=listener.address().port;await new Promise(r=>listener.close(r));const base=`http://127.0.0.1:${port}`;
 const child=spawn(process.execPath,['--experimental-strip-types','server/server.ts'],{cwd:app,env:{...process.env,DB_PATH:dbPath,APP_BASE_URL:base},stdio:['ignore','pipe','pipe']});let logs='';child.stdout.on('data',d=>logs+=d);child.stderr.on('data',d=>logs+=d);
 try{let ready=false;for(let i=0;i<60;i++){try{if((await fetch(base+'/health')).ok){ready=true;break;}}catch{} await new Promise(r=>setTimeout(r,100));}assert(ready,logs);
 const login=await fetch(base+'/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({username:'demo',password:'demo-password'})});assert.equal(login.status,200);const cookie=login.headers.get('set-cookie').split(';')[0];const headers={cookie,'content-type':'application/json'};
 const db=new DatabaseSync(dbPath,{readOnly:true});try{
 const stock=id=>db.prepare('SELECT stock FROM products WHERE id=?').get(id).stock;const count=()=>db.prepare('SELECT count(*) AS n FROM orders').get().n;assert.equal(stock('PRD-001'),10);
 const post=(productId,quantity)=>fetch(base+'/api/orders',{method:'POST',headers,body:JSON.stringify({productId,quantity})});const res=await post('PRD-001',2);assert.equal(res.status,201);const order=await res.json();assert.equal(stock('PRD-001'),8);assert.equal(count(),1);assert.deepEqual({...db.prepare('SELECT id,product_id,quantity,total_pence FROM orders WHERE id=?').get(order.id)},{id:order.id,product_id:'PRD-001',quantity:2,total_pence:100000});
 assert.equal((await post('PRD-001',9)).status,409);assert.equal((await post('PRD-003',1)).status,409);assert.equal(stock('PRD-001'),8);assert.equal(stock('PRD-003'),0);assert.equal(count(),1);
 assert.equal((await post('PRD-001',0)).status,400);assert.equal(count(),1);
 }finally{db.close();}
 }finally{if(child.exitCode===null){child.kill();await new Promise(r=>child.once('exit',r));}fs.rmSync(dir,{recursive:true,force:true});}
});
