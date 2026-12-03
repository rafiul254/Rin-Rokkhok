# Architecture

Round-1 document. This describes the design being committed to, and is explicit about what does not yet exist.

---

## 1. Where the product sits

A payment rail — bank, MFS provider or PSP — already sees every disbursement and repayment that moves across it, tagged with the merchant entity that owns the settlement account. What it does not have is a way to ask *"is this merchant running an unauthorised lending operation?"* on a schedule, with evidence it can act on.

```
        ┌──────────────────────────────────────────────────────────┐
        │  Bank / MFS / PSP                                        │
        │  transaction events, merchant onboarding records          │
        └───────────────────────────┬──────────────────────────────┘
                                    │
                    ┌───────────────▼───────────────┐
                    │  Rin-Rokkhok                  │
                    │                               │
   BFIU public  ───▶│  entity resolution            │
   list (reference) │  watchlist screening          │
                    │  behavioural features         │
                    │  composite scoring            │
                    │  tiering + explanation        │───▶ triage queue
                    │                               │───▶ evidence bundle
                    └───────────────────────────────┘
```

The system is deliberately a **screening layer**, not an adjudicator. It ranks a human being's queue and packages the evidence. It does not block accounts, and it is not designed to.

## 2. Stage by stage

### 2.1 Ingest

Transaction events carry: amount, direction (`disbursement` / `repayment`), channel, device identifier, timestamp and the merchant entity that received or sent the funds. In production these arrive from the rail's own ledger; the interface is intentionally the narrowest one that still supports the features below.

### 2.2 Entity resolution

The binding problem. The BFIU list names *apps*; the rail sees *merchant accounts*. Three mechanisms combine:

1. **Onboarding records** — merchant registration, settlement account, declared business category.
2. **Name normalisation** — case folding, punctuation stripping, removal of generic suffixes (`BD`, `Ltd`, `App`, `Official`), then exact comparison.
3. **Settlement linkage** — merchants whose payout accounts co-occur or share device infrastructure are treated as candidate group members.

Without this stage, watchlist screening produces false positives on every merchant whose name happens to resemble a listed app.

### 2.3 Watchlist screening

Two tiers of match:

| Match | Condition | Tier outcome |
|---|---|---|
| Exact | normalised names identical | `confirmed` |
| Near | token or edit similarity above threshold | flagged for review, not auto-confirmed |

A near match is a lead. The UI says so explicitly, and the name-collision caution in the interface exists because real listed names (*Sonali*, *Taka Nao*) collide with ordinary words and established institutions.

### 2.4 Behavioural features

Nineteen features per entity, grouped:

| Group | Features | Why |
|---|---|---|
| Cost of credit | `repay_ratio`, `implied_apr` | The defining characteristic of the offence — repayment far above principal over a short tenor |
| Tenor | `delay_days`, `delay_7_15` | 7–15 day rollover is the signature of the app-lending model |
| Fan-out / fan-in | `borrowers`, `payers`, `n_disb`, `n_rep`, `median_disb`, `median_rep`, `fan_out`, `fan_in` | Micro-disbursement to many borrowers funnelling into one wallet |
| Amount shape | `round_share`, `amount_entropy`, `median_disb`, `median_rep` | Fee and interest bundled into round numbers |
| Infrastructure | `device_share` | Many borrowers transacting from a shared device pool |
| Timing | `salary_share`, `night_share` | Recovery timed against salary credit |
| Identity | `tenure_days`, `watchlist_sim` | Very short onboarding tenure, watchlist proximity |

`repay_ratio` and `implied_apr` are the two that matter most and the two that no payment message contains. They have to be reconstructed per borrower from the sequence of disbursement and repayment events.

### 2.5 Scoring

Planned composite:

```
score = 0.45 · p_illegal + 0.30 · anomaly + 0.25 · rule_score
```

- `rule_score` — deterministic, auditable rule hits, weighted by severity.
- `anomaly` — unsupervised outlier score over the feature vector, so merchants that misbehave in ways no written rule covers still surface.
- `p_illegal` — supervised estimate, to be trained on the BFIU list as positive labels and screened negative merchants as negatives.

**Tier policy:** `confirmed` = exact watchlist match (overrides the score); `high` ≥ 0.80; `watch` 0.45–0.80; `low` < 0.45.

The weights are a starting position, not a result. They will be set by validation, and the interface will report whichever values survive.

### 2.6 Explanation and export

Each alert carries the feature values that fired, in plain language, and exports as a JSON evidence bundle containing entity identity, scores, features, signals, watchlist state, recommended action and linked entities. The bundle is designed to be attached to an internal investigation record — it is explicitly *not* a Suspicious Transaction Report and does not claim to be one.

## 3. Round-1 boundary

This repository is a **static Round-1 frontend plus documentation**, as §3.2 and §5.3
of the competition rules require until 11 December 2026, 12:00 PM.

| Present | Absent and not claimed |
|---|---|
| Static HTML, CSS and JavaScript | HTTP API |
| A precomputed JSON dataset | Database or schema |
| Documentation and design assets | Trained model, weights or scoring code |
| | Automated test suite for the product |

Every figure on screen is computed at page load from the precomputed dataset.
The *Planned method* screen states this in the interface itself.

### What the prototype covers, and what it would gain in production

The interface is built on behavioural features that a real payment rail can compute
from its own transaction stream. Three of them carry most of the signal and none of
them exist in any payment message today — they have to be reconstructed per borrower
across a sequence of events:

- **repayment ÷ principal** — the defining characteristic of the offence
- **implied APR** — derived from that ratio and the observed tenor
- **fan-in ratio** — how many borrowers pay into how few settlement accounts

In production these are computed live over a rolling window. In this prototype they
are precomputed, which is the difference between a mockup and a product.

## 4. Regulatory references

Cross-checked against press reports (The Daily Star, The Financial Express, Dhaka Tribune) in December 2026. Re-verify against the original circulars before relying on any item.

| Fact | Detail |
|---|---|
| BFIU warning | Issued late August 2026; press coverage dated 28 August. Public list of unauthorised digital-lending apps. |
| Names on list | 30 entries in press coverage; **29 unique** after de-duplication (e.g. `Taka Cash Loan` repeated across outlets). |
| Money Laundering Prevention Act 2012 | Unauthorised lending operates as a predicate offence. |
| Payment and Settlement Systems Act 2024 | s.15(2), cited in the directive — no lending platform without Bangladesh Bank approval. |
| Bangladesh Bank directive | Reported mid-September 2026: banks, MFS providers and PSPs instructed to suspend payment services for listed apps. |
| BTRC | Asked to delist the apps from distribution platforms. |
| Adjacent action | Bangladesh Bank warned against 22 unlicensed payment aggregators, reported 27 September 2026. |

Sources:

- The Daily Star, *BFIU warns against taking loans through apps over fraud, names 30 illegal apps*, 28 Aug 2026.
- The Daily Star, *Banks, MFSs asked to suspend payment services of illegal loan apps*, Sep 2026.
- Dhaka Tribune, *BB instructs banks, MFS providers to block…*, 17 Sep 2026.
- Dhaka Tribune, *BB warns against 22 unauthorized online payment…*, 27 Sep 2026.
- Justice Corner, *Digital lending in Bangladesh: a legal map*, 2026.

## 5. Entity record

Each merchant entity in the prototype carries the following, as a plain JSON object
in `frontend/data.js` — not a database schema:

| Field | Meaning |
|---|---|
| `id`, `name`, `type`, `channel` | identity as observed on the rail |
| `onboarded_days`, `volume` | tenure and settled amount in the window |
| `risk_tier`, `risk_score` | the tier and the composite that produced it |
| `p_illegal`, `anomaly`, `rule_score` | the three components of that composite |
| `watchlist_exact`, `watchlist_sim`, `watchlist_nearest` | screening state against the BFIU list |
| `stats` | the 19 behavioural features |
| `explanation` | plain-language reasons, ordered |
| `alerts` | rule hits with severity and badge |
| `recommended_action` | the analyst's next step |
| `linked` | entities that co-occur on the same rail |
| `daily`, `tx` | per-day totals and a transaction sample |

## 6. Deliberate exclusions

| Excluded | Reason |
|---|---|
| Borrower-level identification | The abuse these apps commit begins with contact-list and photo harvesting. A product that identifies borrowers reproduces it. |
| SMS, call-log or contact access | Same reason; also outside data-minimisation norms. |
| Automated account blocking | The output is a ranked queue with evidence. A human decides. |
| Scraping app stores | Fragile, legally grey, and unnecessary — the rail-side signals are stronger. |

## 7. Known weaknesses

1. **Label scarcity.** 29 positive labels is a small training set. The supervised component will be the weakest part of the pipeline and should be reported as such.
2. **False positives on legitimate micro-lending.** Salary-advance apps, community funds and NGO microfinance will resemble the target pattern on several features. Measuring this false-positive rate is the hardest and most important part of taking the product from a mockup to something an institution will act on.
3. **Entity resolution is the single point of failure.** If the rail's merchant records are poor, screening misses the actor entirely. This is why the product is sold to institutions that own those records.
4. **Adversarial drift.** Operators rename apps and rotate settlement accounts in response to enforcement. The watchlist is static; the behavioural layer is the durable half of the detection.
