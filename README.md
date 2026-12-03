<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/rin-rokkhok-mark-light.svg">
  <img src="brand/rin-rokkhok-mark.svg" alt="Rin-Rokkhok shield logo" width="150">
</picture>

<h1>Rin-Rokkhok</h1>

<h3>ঋণ-রক্ষক · Debt Protector</h3>

<p><b>Predatory-lending detection for banks, MFS providers and payment service providers.</b></p>

<p>
  <a href="#competition-context"><img src="https://img.shields.io/badge/Aethermind_2026-2.4_Fintech_%26_Financial_Inclusion-0F766E?style=for-the-badge" alt="Aethermind 2026 · 2.4 Fintech and Financial Inclusion"></a>
  <a href="#round-1-scope"><img src="https://img.shields.io/badge/Round-1_·_static_prototype-1E293B?style=for-the-badge" alt="Round 1 · static prototype"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-0F766E?style=for-the-badge" alt="License MIT"></a>
  <a href="#data-and-disclosure"><img src="https://img.shields.io/badge/data-100%25_synthetic-64748B?style=for-the-badge" alt="Data 100% synthetic"></a>
</p>

<p>
  <a href="#live-prototype">Live prototype</a> ·
  <a href="#the-problem">Problem</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#planned-method">Method</a> ·
  <a href="#ai-tool-disclosure">Disclosure</a>
</p>

</div>

## At a glance

| | |
|---|---|
| **Problem** | Unlicensed lending apps run on bank, MFS and PSP payment rails, and providers have no automated way to see them. |
| **Solution** | A screening console that groups transactions into one actor, scores lending-like behaviour, and gives analysts an explainable queue and evidence bundle. |
| **Users** | Fraud and compliance teams at banks, MFS providers and payment service providers. |
| **Status** | Round 1 static prototype with synthetic data. No backend or model in this repository. |
| **Track and SDG** | 2.4 Fintech and Financial Inclusion · SDG 8.10 (supporting 16.4) |

---

## Live prototype

| | |
|---|---|
| **Static prototype** | [ADD LIVE URL once GitHub Pages is on] |
| **Pitch deck** (7 slides) | [`Rin-Rokkhok_Round1_Deck.pdf`](Rin-Rokkhok_Round1_Deck.pdf) |
| **Demo video** (≤ 3 min) | [ADD YOUTUBE URL] |

The prototype runs entirely in the browser. Open it and drill from the overview into any entity — no login, no server, no data leaves the page.

## The problem

Digital lending in Bangladesh grew faster than the rules that govern it. In 2026 the BFIU warned that unauthorised lending apps collect users' contacts, photos and other sensitive data, and that borrowers who fail to repay can face blackmail and threats. The apps are not the hard part. **The payment rails that keep them funded are.**

In late August 2026 (press coverage dated 28 August) Bangladesh's Financial Intelligence Unit published a list of unauthorised lending apps. In mid-September 2026 Bangladesh Bank followed with a directive to banks, mobile financial service providers and payment service providers to suspend payment services for those apps, citing Section 15(2) of the Payment and Settlement Systems Act 2024, which bars operating a lending platform without Bangladesh Bank approval. BTRC and other authorities were asked to remove the apps from online platforms.

A circular is not a control. After the directive, a compliance team at a bank or an MFS provider still has to answer, every day, by hand:

- Which of our merchant entities are these apps, given that the app name differs from the merchant account name?
- Which of our merchants behave like a lender we have never seen on any list?
- Of the hundreds of alerts this generates, which ten do we look at first?

Rin-Rokkhok is the tool that answers those three questions.

**Who it is for:** fraud and compliance teams at banks, MFS providers (bKash, Nagad, Upay), payment service providers and payment aggregators — the institutions the directive actually binds.

## Why this is not a wrapper

The product's value is not a model call. It is the layer between a transaction feed and a regulatory list, which does not exist today:

1. **Entity resolution.** App names and merchant names diverge. The pipeline groups transactions into one actor using onboarding records and settlement accounts, so `Popcash`, `POP CASH` and `Pop Cash BD` collapse to a single entity before screening.
2. **Behavioural features a rail can actually compute.** Repayment-to-principal ratio and implied APR are not in any payment message — they have to be reconstructed from the sequence of disbursement and repayment events per borrower.
3. **A labelled frame.** The BFIU list supplies ground truth for the highest-confidence tier, which is what makes the rest of the pipeline measurable rather than a guess.
4. **An evidence trail.** Every alert carries the feature values that produced it and exports as a reviewable bundle, because a compliance decision has to survive an audit.

## How it works

```mermaid
flowchart LR
    A[Transaction events<br/>from bank / MFS / PSP] --> B[Entity resolution]
    B --> C[Watchlist screening<br/>BFIU public list]
    B --> D[Behavioural features<br/>19 per entity]
    C --> E[Composite scoring<br/>rules + anomaly]
    D --> E
    E --> F[Tier assignment<br/>confirmed / high / watch / low]
    F --> G[Analyst triage queue]
    G --> H[Evidence bundle export]
```

Six rules sit on top of the feature layer, each one encoding a lending-abuse heuristic drawn from regulator warnings and press reporting. Thresholds are starting values to be validated:

| Rule | What it catches | Signal |
|---|---|---|
| `WF-MATCH` | Entity matches a BFIU-listed app name | exact / fuzzy name match |
| `HIGH-INT` | Repayment far exceeds principal | repay ÷ principal ≥ 1.35× |
| `SHORT-TENOR` | 7–15 day rollover cycle | share of repayments in window |
| `MANY→N` | Fan-out of micro-disbursements | disbursements per borrower |
| `N→1` | Many borrowers paying one settlement wallet | payers ÷ settlement accounts |
| `FEE-BUILD` | Fee and interest bundled into round amounts | share of round-number repayments |

**Tier policy** — `confirmed` = exact watchlist match; `high` = score ≥ 0.80; `watch` = 0.45–0.80; `low` < 0.45. A score orders a human being's queue. It is not a finding.

> **Name-collision caution.** Some listed app names collide with ordinary words or established institutions. The BFIU list names an app called *"Sonali"*, which is not Sonali Bank, and *"Taka Nao"* / *"TakaNow"* appear as loan-app names in press reports. Screening therefore requires entity resolution against merchant records — a name hit is a lead for investigation, never a conclusion.

## The prototype

| Screen | What it demonstrates |
|---|---|
| **Overview** | Cohort posture: entities screened, flagged, exposure under review, watchlist hits, weekly settlement activity, and the rule-level summary an analyst reads first |
| **Entity triage** | All 76 entities ranked by composite score, filterable by tier, channel and free text |
| **Entity detail** | The signals that fired, the feature values behind them, a transaction sample, linked entities, and the recommended analyst action |
| **Alert feed** | Every rule that fired, filterable by severity, paginated |
| **BFIU watchlist** | The 29 listed names, which ones resolve to an observed entity, and the enforcement chain behind the list |
| **Planned method** | The pipeline, feature set and build plan — explicitly labelled as not yet built |

Screenshots captured from the running prototype are in [`docs/screenshots/`](docs/screenshots/).

### Running it locally

No build step, no package manager, no dependencies. From the repository root:

```bash
python3 -m http.server 8000
# then open http://localhost:8000/frontend/
```

Or open `frontend/index.html` directly. The prototype makes no network calls.

## Round-1 scope

The Aethermind 2026 rules restrict the repository to **a static Round-1 frontend and documentation** until the build window opens at 12:00 PM on 11 December 2026. This repository honours that restriction deliberately and completely:

- **In this repository:** static HTML, CSS and JavaScript; a precomputed JSON dataset; documentation and brand assets.
- **Not in this repository:** no backend, no server code, no database, no model, no scoring pipeline, no test suite, no build tooling. None of these is included in, or claimed as part of, this submission.

Every number on screen is computed from that precomputed dataset at page load. The "Planned method" screen states this in the interface itself, so no reader can mistake the prototype for a working system.

## Data and disclosure

**All transactions in this prototype are synthetic.** They were generated offline with a fixed seed to exhibit the patterns the product is designed to detect: 15,404 transactions across 76 merchant entities over a 120-day window. The scores shown were computed offline and are shipped here only as a static JSON file. No generator, scoring or model code is included in this repository, and all backend and AI code will be written inside the build window (from 11 December 2026, 12:00 PM). No real customer, borrower or institution data is used, and the repository contains no data-acquisition method that would require access to any.

The **BFIU public list** is the one real input. It is public regulatory reference material, used as labelled ground truth for the watchlist tier. The snapshot here reflects the late-August 2026 notice; press coverage counts 30 to 31 entries, of which 29 are unique after de-duplicating names repeated across outlets. It is a demonstration snapshot, not an authoritative legal list — production use must re-verify against the current circular.

The synthetic dataset is clearly labelled in four places: the README, the sidebar of every screen, the footer of every page, and every exported evidence bundle.

## Planned method

Round 1 ships the interface and the method, not a model. Four layers are designed:

1. **Graph and behavioural features** — nineteen per entity, reconstructed across the transaction stream.
2. **Unsupervised anomaly detection** — Isolation Forest, needs no labels, so it runs on a rail's own tape from day one.
3. **An auditable rule engine** — every signal maps to a documented BFIU or Bangladesh Bank pattern, and every alert quotes the rule that fired.
4. **Supervised fusion** — a regularised classifier produces P(illegal), blended with the rule and anomaly scores into one composite, then tiered.

No model is shipped, no metric is claimed, and no evaluation result is reported in this round. The architecture is written up in [`docs/architecture.md`](docs/architecture.md).

## Competition context

**Aethermind 2026** · Category **2.4 Fintech & Financial Inclusion** · SDG **8.10** (strengthen the capacity of domestic financial institutions; supporting **16.4** on illicit financial flows).

| Round | Date |
|---|---|
| Round 1 submission | 5 December 2026 |
| Top 50 announced | 9 December 2026 |
| Round 3 build window | 11–20 December 2026 |
| Demo Day | 21 December 2026, BRAC University |

## Repository layout

```
.
├── frontend/               the static prototype — open index.html
│   ├── index.html
│   ├── styles.css          design system, no framework
│   ├── app.js              application logic, no dependencies
│   └── data.js             precomputed synthetic dataset + BFIU snapshot
├── docs/
│   ├── architecture.md     planned system design, feature set, regulatory references
│   ├── lean-canvas.md      business model canvas
│   └── screenshots/        captures of every screen
├── brand/                  logo suite: mark, lockup, mono, favicon (SVG)
├── Rin-Rokkhok_Round1_Deck.pdf   pitch deck, 7 slides
├── index.html              redirects to frontend/
└── LICENSE                 MIT
```

## AI tool disclosure

In line with the competition's disclosure requirement (rule 7.2), these AI tools were used in preparing this Round-1 submission:

| Tool | Used for |
|---|---|
| Claude (Anthropic) | brainstorming the product concept, researching regulatory background, drafting documentation and the pitch deck, and generating HTML, CSS and JavaScript for the prototype |

All AI-generated code and text was reviewed by team members. The logo SVGs were generated by a script written with AI assistance. No AI-generated images or video are used. Facts about BFIU and Bangladesh Bank actions come from press reports (The Daily Star, The Financial Express, Dhaka Tribune) and must be re-verified against the original circulars before reliance.

## Limitations

- **There is no live scoring model in this repository.** Scores in the prototype are precomputed offline from a synthetic dataset, not produced by a live pipeline.
- **The dataset is synthetic and therefore optimistic.** Real merchant traffic contains far more legitimate small-lending, salary-advance and community-fund behaviour than the demo cohort, which is where false positives will come from.
- **The BFIU snapshot is a point-in-time copy** of a public notice, not a maintained feed.
- **The product cannot identify borrowers.** It is deliberately scoped to merchant-side settlement patterns, on the argument that borrower-level surveillance would reproduce the abuse it is meant to stop.

## Team

| Name | Role | Institution |
|---|---|---|
| Rafiul Islam | Team leader | University of Frontier Technology, Bangladesh |
| Syed Mashiur Rahman | Team member | University of Frontier Technology, Bangladesh |

## License

[MIT](LICENSE) © 2026 the Innovex team.

---

<div align="center">
<sub><b>ঋণ-রক্ষক</b> — <i>rin</i>, the debt; <i>rokkhok</i>, the one who guards it.</sub>
</div>
