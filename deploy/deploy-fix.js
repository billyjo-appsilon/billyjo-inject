'use strict';

// BillyJo logscript inject-pin deploy through the EXISTING real Chrome.
//
// Previously this script launched headless Chromium and saved the whole repo
// copy of current-logscript.html (plus forced domain-verification setup fields). That
// violated the existing-Chrome-only rule and could overwrite live settings with
// a stale file. It now:
//   1. reads only the release hash (BILLYJO_INJECT_HASH or the single pin in
//      current-logscript.html) and confirms both CDNs serve it;
//   2. drives the verified ai.appsilon@gmail.com / "Your Chrome" session over
//      AppleScript, failing closed instead of restarting Chrome;
//   3. reads the LIVE logscript, changes only the inject loader pin, keeps a
//      private rollback copy, saves, and verifies exact readback with all other
//      setup fields unchanged;
//   4. verifies the storefront loads the pinned hash, review badges and the
//      Icon Pro / Icon3 제휴카드·타사보상 price rows.
//
// Usage (same as the daily cron):
//   node --env-file=/Users/appsilon/repos/jaden/billyjo_admin2/admin2_backend/.env deploy-fix.js
// Options: --dry-run (no save), --skip-live (no storefront check),
//          --rollback <file> (restore a saved rollback copy),
//          --force-resave (re-POST identical live content to validate the save path).
// Credentials are used only if the existing Chrome tab is not signed in.

const path = require('path');
const fs = require('fs');
const { createChromeSession, deployPin, resolveReleaseHash, SETUP_URL } = require('./existing-chrome-logscript');
const { checkCdn, verifyStorefront } = require('./existing-chrome-live-verify');

function arg(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

(async () => {
  const dryRun = process.argv.includes('--dry-run');
  const skipLive = process.argv.includes('--skip-live');
  const forceResave = process.argv.includes('--force-resave');
  const rollbackPath = arg('--rollback');
  const gateMode = String(process.env.BILLYJO_HOME_RENDER_GATE || '').trim();
  const log = (msg) => console.log(`[deploy-fix] ${msg}`);

  let release = null;
  let rollbackContent = null;
  if (rollbackPath) {
    rollbackContent = fs.readFileSync(rollbackPath, 'utf8');
    log(`rollback mode from ${rollbackPath}`);
  } else {
    release = resolveReleaseHash({
      envHash: process.env.BILLYJO_INJECT_HASH,
      logscriptPath: path.join(__dirname, 'current-logscript.html'),
    });
    log(`release hash ${release.hash} (${release.source})`);
    const cdn = await checkCdn(release.hash);
    log(`CDN ${JSON.stringify(cdn)}`);
    if (!cdn.ok) throw new Error(`CDN_NOT_READY: ${JSON.stringify(cdn)}`);
  }

  const session = createChromeSession();
  const creds = {
    user: process.env.BILLYJO_ADMIN_USER || process.env.ADMIN1_USERNAME,
    pass: process.env.BILLYJO_ADMIN_PASS || process.env.ADMIN1_PASSWORD,
  };
  let result;
  let live = null;
  try {
    result = deployPin({ releaseHash: release && release.hash, gateMode, creds, dryRun, session, log, rollbackContent, forceResave });
    log(`admin ${JSON.stringify(result)}`);
    if (!dryRun && !skipLive && release) {
      live = verifyStorefront(session, release.hash, log);
      log(`storefront ${JSON.stringify(live)}`);
    }
  } finally {
    try {
      if (session.state.tabId && !session.closeIfCreated()) {
        // Reused pre-existing admin tab: leave it on the admin setup page.
        if (!String(session.url()).includes('adminnew.rental-shop.net')) session.navigate(SETUP_URL);
      }
    } catch (error) {
      console.error(`[deploy-fix] tab cleanup warning: ${error.message}`);
    }
  }
  if (live && !live.ok) throw new Error(`STOREFRONT_VERIFICATION_FAILED: ${JSON.stringify(live)}`);
  console.log(JSON.stringify({ ok: true, admin: result, storefront: live }, null, 2));
})().catch((error) => {
  console.error(error && error.stack || error);
  process.exit(1);
});
