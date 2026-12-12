# BillyJo deployment safety

## Safe commands

- Pure/static regression suite: `node deploy/run-safe-tests.js`
- Existing-session deployment: `node --env-file=/Users/appsilon/repos/jaden/billyjo_admin2/admin2_backend/.env deploy/deploy-fix.js`
- Deterministic daily release: `node deploy/daily-release.js --execute`

The pure/static suite prints every legacy browser contract it did not execute. Those files are not counted as passing. A UI result is valid only when it is later run through a verified existing `ai.appsilon@gmail.com` / `Your Chrome` session.

## Browser contract

Deployment never launches Playwright, Chromium, a profile, or a window. A new task tab is created in the front window only when Chrome's Local State shows the verified `Default` (`ai.appsilon@gmail.com`) profile as the sole open profile and the front window is a normal window. It inventories stable Chrome window/tab IDs and reuses only a clean tab that already carries the `billyjo-inject-deploy-v1` ownership marker. An unowned, unknown, or dirty admin tab is left untouched; the runner creates one marked task tab in the existing verified window and closes only that exact tab.

The runner preserves the live narrow-patch contract:

1. read the live logscript twice;
2. change only the inject loader pin (and an explicitly requested render gate);
3. fingerprint unrelated form controls without storing their values;
4. reject password/non-password autofill surprises;
5. POST only to the same origin with the live form encoding;
6. require exact persisted readback and unchanged unrelated fields.

## Artifact and lineage gate

Before browser mutation, the requested hash must resolve to a commit that is an ancestor of the current pin commit. The repository pin must resolve to that same commit. Both jsDelivr hosts must serve:

- `inject.js` byte-for-byte equal to the Git blob;
- `inject.min.js` with identical bytes on both hosts;
- the review badge, affiliate-card, and other-company reward markers in both forms.

HTTP 200 and approximate size alone are not release proof.

## Rollback

Rollback is an explicit downgrade and is never inferred from a failed verification. Use only a rollback file created by this runner under `/Users/appsilon/.openclaw/state/billyjo-logscript-rollback`, keep its sibling metadata file, and authorize the exact current live SHA-256:

```sh
node --env-file=/Users/appsilon/repos/jaden/billyjo_admin2/admin2_backend/.env deploy/deploy-fix.js \
  --rollback /Users/appsilon/.openclaw/state/billyjo-logscript-rollback/logscript-....html \
  --authorize-rollback-from <current-live-sha256>
```

## Scheduler command

After integration, replace the prose command chain with exactly:

```sh
cd /Users/appsilon/repos/jaden/billyjo-inject && node deploy/daily-release.js --execute
```

The driver locks against overlap (reclaiming a lock whose owner process is gone), runs both updaters from its own checkout, requires clean tracked `main` exactly at `origin/main`, runs both snapshot updaters, commits only the expected files, reconciles the pin even when snapshots are unchanged, runs safe tests, pushes without force, proves CDN bytes/markers/lineage, then reconciles the live admin pin.

## Storefront price-state contract

`existing-chrome-live-verify.js` requires every list card to carry `data-bj-price-status`, rejects a
visible affiliate-card line on any card that is not detail-verified, and rejects any price line without
its ⓘ condition trigger. Icon Pro / Icon3 must render with a status, but a numeric trade-in row is not
required: `unavailable`, `unverified`, `price-mismatch` and `unregistered` are truthful outcomes.

## Result marker

Each run writes `/Users/appsilon/.openclaw/state/billyjo-daily-release-last.json` (mode 0600) with
`ok`, the release hash, commit and source SHA-256, or the error text.
