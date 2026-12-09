'use strict';
const copilot = require('./copilot.cjs');
(async () => {
  try {
    const result = await copilot.status();
    if (!result.authenticated) throw Error('SDK authentication unavailable.');
    const model = process.argv[2] || 'claude-haiku-4.5';
    if (!result.models.some(m => m.id === model)) throw Error('Choose a model returned by diagnose.cjs.');
    const response = await copilot.ask({
      agent: {
        id: 'pipeline', name: 'Pipeline Orchestrator',
        file: 'pipeline-orchestrator',
        skills: ['knowledge-pipeline-plan', 'knowledge-quality-gates', 'knowledge-guardrails']
      },
      model, prompt: 'Discover application pages and navigation links.', kind: 'plan'
    });
    console.log(JSON.stringify(response, null, 2));
    if (response?.mode !== 'discover' || Object.keys(response).length !== 1) {
      throw Error('Expected discover classification; do not override a rejection.');
    }
    console.log('SUCCESS: live inference returned a valid discovery plan.');
  } catch (error) {
    console.error(error.stack || error.message);
    process.exitCode = 1;
  }
})();
