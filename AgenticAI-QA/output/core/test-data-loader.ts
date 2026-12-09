import fs from 'node:fs';import path from 'node:path';
const root=path.resolve(__dirname,'../test-data');
function read(file:string){const p=path.resolve(root,file+'.json');if(!p.startsWith(root+path.sep))throw Error('Invalid test data path');return JSON.parse(fs.readFileSync(p,'utf8'));}
export function loadTestData(scenario:string,shared:string[]=[]):any{return Object.assign({},...shared.map(s=>read('shared/'+s)),read(scenario));}
