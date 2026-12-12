'use strict';

function forbidLegacyBrowserLaunch(entrypoint) {
  const name = String(entrypoint || 'unknown');
  throw new Error(
    `LEGACY_BROWSER_ENTRYPOINT_BLOCKED: ${name}. ` +
    'This repository is bound to the already-running verified ai.appsilon@gmail.com / Your Chrome session. ' +
    'Do not launch headless Chromium, a new window, or a new profile. Migrate this check to a pure harness or an explicit existing-session runner.'
  );
}

function assertExistingSessionEnvironment(env = process.env) {
  if (env.BILLYJO_EXISTING_CHROME_ACK !== 'ai.appsilon@gmail.com/Your Chrome') {
    throw new Error('EXISTING_CHROME_ACK_REQUIRED');
  }
  return true;
}

module.exports = { assertExistingSessionEnvironment, forbidLegacyBrowserLaunch };
