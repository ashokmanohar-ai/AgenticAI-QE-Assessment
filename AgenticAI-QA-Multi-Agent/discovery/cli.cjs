'use strict';
const E=require('./engine.cjs');
const args=process.argv.slice(2);if(!args.includes('--authorised')||!args[0]||args[0].startsWith('--')){console.error('Usage: npm run discover -- https://your-authorised-uat.example --authorised [--discover] [--headless]');process.exit(2);}
try{const r=E.start({url:args[0],approved:true,mode:args.includes('--discover')?'discover':'navigate',headless:args.includes('--headless')});process.on('SIGINT',()=>E.cancel(r.id));E.wait().then(()=>{console.log(JSON.stringify({id:r.id,status:r.status,pages:r.pages.length,message:r.message,report:E.RUNS+'/'+r.id+'/report.html'},null,2));process.exitCode=r.status==='Completed'?0:1;});}catch(e){console.error(e.message);process.exitCode=2;}
