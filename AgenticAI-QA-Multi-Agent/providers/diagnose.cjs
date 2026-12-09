'use strict';
const copilot = require('./copilot.cjs');
(async () => {
  try {
    console.log('Node:', process.version, process.platform, process.arch);
    const result = await copilot.status();
    console.log(JSON.stringify(result, null, 2));
    if (!result.authenticated || !result.models.length) process.exitCode = 1;
  } catch (error) {
    console.error(error.stack || error.message);
    process.exitCode = 1;
  }
})();
