import {DatabaseSync,type SQLInputValue} from 'node:sqlite';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import type {TestInfo} from '@playwright/test';
const root=path.resolve(__dirname,'../..');
export const inventoryDbPath=path.join(root,'applications/react-inventory-lab/data/inventory.db');
function checkPath(){if(process.env.DB_PATH&&path.resolve(process.env.DB_PATH)!==inventoryDbPath)throw Error('SQL assessment permits only bundled lab database');return inventoryDbPath;}
export function queryDatabase(sql:string,...params:SQLInputValue[]):Record<string,unknown>[] {
  if(!/^\s*SELECT\b/i.test(sql)||/;\s*\S/.test(sql))throw Error('Only a single SELECT is allowed');
  const db=new DatabaseSync(checkPath(),{readOnly:true});try{db.exec('PRAGMA query_only=ON; PRAGMA busy_timeout=5000;');return db.prepare(sql).all(...params).map(row=>({...row}));}finally{db.close();}
}
export async function assertSql(testInfo:TestInfo,label:string,sql:string,params:SQLInputValue[],expectedRows:Record<string,unknown>[]) {
  let actual:Record<string,unknown>[];try{actual=queryDatabase(sql,...params);}catch(e){await testInfo.attach(`SQL error — ${label}`,{body:JSON.stringify({sql,params,error:String(e)},null,2),contentType:'application/json'});throw e;}
  const passed=isDeepStrictEqual(actual,expectedRows);
  await testInfo.attach(`SQL — ${label}`,{body:JSON.stringify({sql,params,expected:expectedRows,actual,passed},null,2),contentType:'application/json'});
  if(!passed)throw Error(`SQL business assertion failed: ${label}; expected ${JSON.stringify(expectedRows)}; actual ${JSON.stringify(actual)}`);
}
export function resetInventory(){checkPath();const r=spawnSync(process.execPath,[path.join(root,'scripts/reset-inventory.js')],{env:{...process.env,DB_PATH:inventoryDbPath},encoding:'utf8'});if(r.status!==0)throw Error('Inventory reset failed: '+(r.stderr||r.error?.message||r.stdout));}
