const path = require('path');
const { spawnSync } = require('child_process');

const test = path.join(__dirname, '..', 'tests', 'home-promotion-api-fallback-render.test.mjs');
const result = spawnSync(process.execPath, ['--test', test], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exit(result.status === null ? 1 : result.status);
