'use strict';
const C=require('./copilot.cjs');
process.on('message',async msg=>{try{const value=msg.action==='status'?await C.status():await C.ask(msg.payload);process.send({ok:true,value},()=>process.exit(0));}catch(e){process.send({ok:false,error:'Copilot request failed. Check SDK installation, CLI login, model entitlement, network and enterprise policy.'},()=>process.exit(1));}});
