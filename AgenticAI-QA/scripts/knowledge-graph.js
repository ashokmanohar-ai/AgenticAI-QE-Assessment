#!/usr/bin/env node
// Scoped, evidence-backed graph. The agent interprets source; this CLI validates, persists and retrieves it.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '..');
const APP = path.join(ROOT, 'applications/react-inventory-lab');
const OUT = path.join(ROOT, 'output/discovery');
const FEATURE = path.join(ROOT, 'scenarios/web/inventory/featurefiles/inventory-discovered.feature');
const digest = data => crypto.createHash('sha256').update(data).digest('hex');
const write = (name, data) => { fs.mkdirSync(OUT, {recursive:true}); fs.writeFileSync(path.join(OUT,name),JSON.stringify(data,null,2)+'\n'); };
const read = name => JSON.parse(fs.readFileSync(path.join(OUT,name),'utf8'));
function assert(ok, message) { if (!ok) throw Error(message); }
function scan() {
  const files = [];
  function visit(dir) { for (const e of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))) {
    const full=path.join(dir,e.name); if(e.isSymbolicLink()) continue;
    if(e.isDirectory()) visit(full);
    else if(e.isFile() && /\.(tsx?|jsx?|sql)$/.test(e.name) && !/\.(test|spec)\./.test(e.name)) {
      const data=fs.readFileSync(full); assert(data.length<=200000,'Source file exceeds demo limit');
      files.push({file:path.relative(APP,full).split(path.sep).join('/'),sha256:digest(data),lines:data.toString('utf8').split(/\r?\n/).length});
    }
  }}
  for(const folder of ['src','server','database']) visit(path.join(APP,folder));
  assert(files.length>0,'No application source files');
  return {repository:'react-inventory-lab',revision:digest(JSON.stringify(files)),files};
}
const kinds=new Set(['Application','Page','API','Table','BusinessRule','DataFixture','Validation','Flow']);
const relations=new Set(['CONTAINS','NAVIGATES_TO','CALLS','READS_FROM','WRITES_TO','VALIDATES','IMPLEMENTS','USES','HAS_RULE']);
const idOk = id => typeof id==='string' && /^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(id);
function validateGraph(g, manifest=scan()) {
  assert(g && g.revision===manifest.revision,'Graph revision differs from current source; rescan');
  assert(Array.isArray(g.nodes)&&g.nodes.length>=5&&g.nodes.length<=200,'Expected 5–200 graph nodes');
  assert(Array.isArray(g.edges)&&g.edges.length>=4&&g.edges.length<=500,'Expected 4–500 graph edges');
  const files=new Map(manifest.files.map(f=>[f.file,f])); const ids=new Set();
  function evidence(e) { assert(e && files.has(e.file),'Evidence file outside manifest'); const f=files.get(e.file); assert(Number.isInteger(e.start)&&Number.isInteger(e.end)&&e.start>=1&&e.end>=e.start&&e.end<=f.lines,'Invalid source lines: '+e.file); }
  const cleanNodes=g.nodes.map(n=>{assert(idOk(n.id)&&!ids.has(n.id)&&kinds.has(n.kind),'Invalid or duplicate node ID/kind');ids.add(n.id);assert(typeof n.summary==='string'&&n.summary.trim()&&n.summary.length<=600,'Invalid summary');evidence(n.evidence);return {id:n.id,kind:n.kind,summary:n.summary,evidence:{file:n.evidence.file,start:n.evidence.start,end:n.evidence.end}};});
  const edgeIds=new Set();const cleanEdges=g.edges.map(e=>{assert(ids.has(e.from)&&ids.has(e.to)&&relations.has(e.type)&&e.from!==e.to,'Invalid edge');const key=JSON.stringify([e.from,e.type,e.to]);assert(!edgeIds.has(key),'Duplicate edge');edgeIds.add(key);evidence(e.evidence);return {from:e.from,to:e.to,type:e.type,evidence:{file:e.evidence.file,start:e.evidence.start,end:e.evidence.end}};});
  assert(['Page','API','Table','BusinessRule'].every(k=>cleanNodes.some(n=>n.kind===k)),'Graph must cover Page, API, Table and BusinessRule');
  return {revision:g.revision,nodes:cleanNodes,edges:cleanEdges};
}
async function withDb(fn) {
  const neo4j=require('neo4j-driver'); const uri=process.env.NEO4J_URI||'neo4j://127.0.0.1:7687';
  assert(process.env.NEO4J_PASSWORD,'Set NEO4J_PASSWORD in root .env');
  const driver=neo4j.driver(uri,neo4j.auth.basic(process.env.NEO4J_USERNAME||'neo4j',process.env.NEO4J_PASSWORD));
  const session=driver.session({database:process.env.NEO4J_DATABASE||'neo4j'});
  try { await driver.verifyConnectivity(); return await fn(session); } finally { await session.close(); await driver.close(); }
}
async function ingest() {
  const g=validateGraph(read('graph.json')); const graphHash=digest(JSON.stringify(g));
  const scope=`inventory-assessment:${g.revision}:${graphHash}`;
  await withDb(s=>s.executeWrite(async tx=>{
    await tx.run('MERGE (r:QEGraph {scope:$scope}) SET r.revision=$revision, r.graphHash=$graphHash',{scope,revision:g.revision,graphHash});
    await tx.run(`UNWIND $nodes AS x MATCH (r:QEGraph {scope:$scope}) MERGE (n:QEFact {scope:$scope,id:x.id}) SET n.kind=x.kind,n.summary=x.summary,n.file=x.evidence.file,n.start=x.evidence.start,n.end=x.evidence.end MERGE (r)-[:HAS_FACT]->(n)`,{scope,nodes:g.nodes});
    for(const e of g.edges) await tx.run(`MATCH (a:QEFact {scope:$scope,id:$from}),(b:QEFact {scope:$scope,id:$to}) MERGE (a)-[r:${e.type}]->(b) SET r.file=$file,r.start=$start,r.end=$end`,{scope,from:e.from,to:e.to,file:e.evidence.file,start:e.evidence.start,end:e.evidence.end});
  }));
  write('ingestion.json',{scope,revision:g.revision,graphHash,nodeCount:g.nodes.length,edgeCount:g.edges.length,ingestedAt:new Date().toISOString()});
  console.log('Ingested '+scope+'; '+g.nodes.length+' nodes, '+g.edges.length+' edges');
}
async function query() {
  const receipt=read('ingestion.json'); const g=validateGraph(read('graph.json')); assert(receipt.graphHash===digest(JSON.stringify(g)),'Ingest current graph first');
  const context=await withDb(async s=>{
    const p={scope:receipt.scope};
    const n=await s.run('MATCH (:QEGraph {scope:$scope})-[:HAS_FACT]->(n:QEFact) RETURN n.id AS id,n.kind AS kind,n.summary AS summary,n.file AS file,toInteger(n.start) AS start,toInteger(n.end) AS end ORDER BY id',p);
    const e=await s.run('MATCH (a:QEFact {scope:$scope})-[r]->(b:QEFact {scope:$scope}) RETURN a.id AS source,type(r) AS type,b.id AS target,r.file AS file,toInteger(r.start) AS start,toInteger(r.end) AS end ORDER BY source,type,target',p);
    const convert=record=>Object.fromEntries(Object.entries(record.toObject()).map(([k,v])=>[k,v&&typeof v.toNumber==='function'?v.toNumber():v]));
    return {scope:receipt.scope,revision:g.revision,graphHash:receipt.graphHash,retrievedAt:new Date().toISOString(),nodes:n.records.map(convert),edges:e.records.map(convert)};
  });
  assert(context.nodes.length===g.nodes.length&&context.edges.length===g.edges.length,'Graph retrieval count mismatch');
  const nodeMap=new Map(context.nodes.map(n=>[n.id,n]));
  for(const n of g.nodes){const a=nodeMap.get(n.id);assert(a&&a.kind===n.kind&&a.summary===n.summary&&a.file===n.evidence.file&&a.start===n.evidence.start&&a.end===n.evidence.end,'Graph retrieved node differs from ingested fact: '+n.id);}
  const edgeMap=new Map(context.edges.map(e=>[JSON.stringify([e.source,e.type,e.target]),e]));
  for(const e of g.edges){const a=edgeMap.get(JSON.stringify([e.from,e.type,e.to]));assert(a&&a.file===e.evidence.file&&a.start===e.evidence.start&&a.end===e.evidence.end,'Graph retrieved edge differs from ingested fact');}
  write('context.json',context);console.log(`Retrieved ${context.nodes.length} nodes and ${context.edges.length} edges from Neo4j`);
}
function validateScenarios() {
  const context=read('context.json'); assert(context.revision===scan().revision,'Source changed since retrieval');
  const g=validateGraph(read('graph.json'));assert(context.graphHash===digest(JSON.stringify(g)),'Graph changed since retrieval');
  const feature=fs.readFileSync(FEATURE,'utf8'); const trace=read('trace.json');
  const titles=[...feature.matchAll(/^\s*Scenario:\s*(.+)$/gm)].map(x=>x[1].trim());
  assert(!/^\s*Scenario Outline:/m.test(feature)&&titles.length>=5&&titles.length<=10&&new Set(titles).size===titles.length,'Use 5–10 unique plain Scenarios');
  assert(trace.scope===context.scope&&Array.isArray(trace.scenarios)&&trace.scenarios.length===titles.length,'Trace does not match graph/feature');
  const ids=new Set(context.nodes.map(n=>n.id));const seen=new Set();
  for(const t of trace.scenarios){assert(titles.includes(t.title)&&!seen.has(t.title)&&Array.isArray(t.factIds)&&t.factIds.length>0&&t.factIds.every(id=>ids.has(id)),'Trace missing/invalid');seen.add(t.title);}
  assert(/SQL/i.test(feature),'Feature must include SQL business assertions');
  return {scope:context.scope,revision:context.revision,featureHash:digest(feature),traceHash:digest(JSON.stringify(trace)),contextHash:digest(JSON.stringify(context)),count:titles.length};
}
function approve() {const a=validateScenarios();write('approval.json',{...a,approvedAt:new Date().toISOString(),method:'explicit reviewer CLI approval'});console.log('Approved '+a.count+' scenarios.');}
function checkApproval(){const a=validateScenarios(),b=read('approval.json');for(const [k,v] of Object.entries(a))assert(b[k]===v,'Approval stale: '+k);console.log('Approval valid for '+a.count+' scenarios');}
async function main(){switch(process.argv[2]){case 'scan':write('manifest.json',scan());console.log('Source manifest written to output/discovery/manifest.json');break;case 'validate':validateGraph(read('graph.json'));console.log('Graph structure/evidence validated');break;case 'ping':await withDb(s=>s.run('RETURN 1 AS ok'));console.log('Neo4j connected');break;case 'ingest':await ingest();break;case 'query':await query();break;case 'validate-scenarios':console.log(validateScenarios());break;case 'approve':assert(process.argv[3]==='--reviewed','A human must review the feature, trace and context; run approve --reviewed manually');approve();break;case 'check-approval':checkApproval();break;default:throw Error('Usage: graph scan|validate|ping|ingest|query|validate-scenarios|approve --reviewed|check-approval');}}
module.exports={scan,validateGraph};if(require.main===module)main().catch(e=>{console.error('Graph command failed: '+e.message);process.exitCode=1;});
