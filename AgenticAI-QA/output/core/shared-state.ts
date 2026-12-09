import fs from 'node:fs';import path from 'node:path';const file=path.join(__dirname,'../test-data/shared-state.json');
function read():Record<string,unknown>{return fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{};}
export function saveState(key:string,value:unknown){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify({...read(),[key]:value},null,2));}
export function getState(key:string):any{return read()[key];}export const loadState=getState;
