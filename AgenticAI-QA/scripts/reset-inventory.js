const {spawnSync}=require('node:child_process');const path=require('node:path');
const app=path.resolve(__dirname,'../applications/react-inventory-lab');
const db=path.resolve(process.env.DB_PATH||path.join(app,'data/inventory.db'));
if(db!==path.join(app,'data/inventory.db')){console.error('Assessment reset only permits the bundled lab database');process.exit(1);}
const r=spawnSync(process.execPath,['--experimental-strip-types','server/reset.ts'],{cwd:app,env:{...process.env,DB_PATH:db},stdio:'inherit'});process.exitCode=r.status??1;
