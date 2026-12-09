'use strict';
require('./index.cjs').status('copilot').then(r=>{console.log(r.authenticated?`Authenticated; ${r.models.length} models available.`:'Not authenticated. Run copilot auth login and retry.');if(!r.authenticated)process.exitCode=1;}).catch(e=>{console.error(e.message);process.exitCode=1;});
