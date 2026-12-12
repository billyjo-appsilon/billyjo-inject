# List-card price integrity

Applies to the product-list price block (`.bj-pz`, `bjpFormat` in `inject.js`) and the
mobile category grid (`bjct`), which share `PRELOADED_PRICE_SNAPSHOT` and the pure
`bjPriceResolver` at the top of `inject.js`.

## Identity

A price is shown only for the exact tuple it was sourced from:

| Line | Tuple | Source |
| --- | --- | --- |
| 최저 | list card's own displayed fee | native list (`.fee`) |
| 제휴💳 (verified) | product ID + term whose detail fee equals the list fee + one named card programme + one spend tier | detail page `prod_view/<pid>` (pids in `data/price-offer-registry.json`) |
| 타사보상 | normalized model + management (`self` / `visit-N`) + obligation term, where the sheet's 약정할인가 equals the list fee | published price sheet (`scripts/update-price-snapshot.mjs`) |

Never used: the site's own list `.fee2` card price (it names no card programme or spend tier), a generic `fee − 30,000` estimate, a model-name-only lookup, the lowest
trade-in price across other terms or management methods, hand-entered per-pid values,
or a temporary first-year discount presented as the monthly fee.

## Card price semantics

For a verified pid the resolver evaluates every card programme on the detail page and
every spend tier: `price = max(0, fee − tier discount)`. It shows the lowest price, and
at that price the lowest spend tier (least restrictive qualifying condition). The ⓘ
modal names the card, spend tier, promotion month, term and management, lists all tiers
of that card with their resulting prices, and states that a discount above the fee is not
paid out. A `0원` card price is therefore always a named tier condition, not an estimate.

Programmes labelled `N월 신규발급` are valid only in KST month N; standing programmes
have no month. In January a December promotion drops out automatically.

## Trade-in semantics

- Coway sheet layout: 타사보상 렌탈료 column on the same row. The displayed amount is the
  full-term trade-in fee. The sheet's "타사보상시 1년간 렌탈료 1만원할인" is shown as a
  separate 12-month amount only when the sheet's promotion month equals the current KST
  month; otherwise the modal says it must be confirmed and it is not reflected in the price.
- Separate-row layout (Chungho, Cuckoo): a `[타사보상]` row (fee = trade-in fee) is paired
  with the single `[신규]/[일반]/[기본]` base row of the same model, marketing name,
  management and term. Package/bundle rows are never paired; ambiguous pairs are dropped.
- Rows whose term cell is not an integer (shifted columns, e.g. LG `WU923A…B, AS`) are
  rejected and counted as `malformed_rows`.
- Colour-only model variants (`CHPI-620L(BLACKV2)`/`(WHITEV2)`) bind only when every
  variant gives the same result.

## Fail-closed states (`data-bj-price-status`)

| Status | Meaning | Rendering |
| --- | --- | --- |
| `verified` | registered pid, fresh snapshot, list fee matches a detail term | card/trade-in lines with ⓘ |
| `unregistered` | pid not in the registry (new IDs, other categories) | 최저 only, plus trade-in if bound to an exact sheet tuple; never a card line |
| `price-mismatch` | list fee no longer matches the verified detail terms | 최저 only |
| `unverified` | detail page fetch failed or incomplete | 최저 only (native card not trusted) |
| `stale-source` | snapshot older than 2 days (one missed daily run tolerated), from the future, or not v2 | 최저 only |
| `no-regular` | list card has no parseable fee | nothing added |
| `unavailable` | detail page shows no terms and a 0원 fee | `확인필요 · 가격 상담 문의`, sort weight 0; removed from the mobile grid and the home benefit fallback list |

## Review badges

List and mobile-grid badges show only real model / model-line review counts. Category
pools, a fixed `후기 100` floor, hand-entered per-pid counts and default ratings are not used;
without evidence the badge is hidden.

## Daily update

`node scripts/update-price-snapshot.mjs` (or `--dry-run` to print without writing) fetches
every published sheet tab and each registered detail page, then rewrites the two
`PRELOADED_PRICE_SNAPSHOT*` lines. It prints tuple, malformed-row, conflict and per-pid
status counts. A pid whose page fails (after one retry) is written as `unverified`, never with a guessed value.
If any sheet tab cannot be fetched the whole trade-in index is dropped (`by_offer = {}`, `sheet.error`),
so a service error never carries yesterday's trade-in prices forward.

## Mobile grid and home benefit list

The curated mobile water grid (`bjct` RAW) and the home benefit fallback list use the same resolver.
RAW `final`/`disc` values are never shown: an unregistered pid renders its regular fee only, a
verified-unavailable pid is removed, and a verified card price carries the same ⓘ condition button
(`data-bj-price-pid`) that opens the shared condition modal. Other grid categories reuse native list
cards, which go through the list renderer above.

## Coverage

`data/price-offer-registry.json` covers every product on water-purifier list page 1 (2026-12-12
discovery) and the curated mobile water grid. New product IDs need no code change to be safe: until
registered they render as `unregistered`. A sheet tab whose header names a promotion month other than the current KST
month (the live Coway tab still reads 4월 프로모션) supplies no trade-in line at all; only tabs with no month
label are treated as standing prices.

## Other fail-closed rules

- The list labels the card's fee `최저`, so a verified pid whose list fee is a real term but not the lowest
  detail term is `price-mismatch` (no discount lines).
- The native `.fee2` is hidden on every list card; late-loaded mobile-tab cards are formatted on
  `bj:native-cards-inserted`.
- Inject-built water / Icon3 search cards (`data-bj-synthetic`) are removed unless their pid verifies.
- The mobile grid drops `price-mismatch` items (its stored regular fee is stale).
- The home promotion shows a 제휴카드가 only when the Admin2 API supplied it for that product; the
  hand-entered `AFFILIATE_PRICES` table is no longer used as a fallback.

Tests: `node --test tests/list-price-integrity.test.mjs` (pure; no browser or network).
