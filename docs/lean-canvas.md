# Lean canvas

Rin-Rokkhok · Aethermind 2026 · Category 2.4 Fintech & Financial Inclusion

---

| | |
|---|---|
| **Problem** | Bangladesh Bank directed banks, MFS providers and PSPs to suspend payment services for BFIU-listed lending apps in September 2026. Compliance teams must now identify those apps on their own rails — but the app name differs from the merchant account name, no tooling maps one to the other, and manual review does not scale across tens of thousands of merchants. |
| **Customer segments** | Primary: financial-crime compliance and merchant-risk teams at scheduled banks and MFS providers (bKash, Nagad, Upay). Secondary: payment service providers and payment aggregators, who carry the same obligation under the PSS Act 2024. |
| **Existing alternatives** | Manual name search against a PDF circular. Transaction monitoring rules tuned for AML, which look for structuring and velocity, not lending patterns. Reputational risk accepted until an incident. |
| **Unique value proposition** | Turn the BFIU list and the rail's own transaction history into a ranked, evidence-backed triage queue — in one screen, with the reasoning attached. |
| **Solution** | Entity resolution (app → merchant account), 19 behavioural features reconstructed from the transaction stream, composited with watchlist matching, rule hits and an anomaly score. Every alert exports as an evidence bundle. |
| **Channels** | Direct to compliance teams. Conference and industry-association briefings. Bangladesh Bank sandbox and regulatory-tech programmes. |
| **Revenue streams** | Annual platform licence per institution, banded by merchant-base size; optional per-screened-entity pricing for PSPs with high merchant churn. |
| **Cost structure** | Engineering (dominant in year one), compliance and legal review, cloud hosting, sales. Marginal cost per screened entity is close to zero — this is a software business, not a data business. |
| **Key metrics** | Entities screened per month; alerts actioned per analyst-hour; precision at the top tier (the metric that decides renewal); time from list publication to first block. |
| **Unfair advantage** | The feature definitions and the entity-resolution logic are the product. They are derived from how these specific apps were documented to operate, not from a generic anomaly model — and they compound with every institution's merchant graph. |
| **Early adopters** | Mid-size MFS providers and PSPs facing direct regulatory pressure and lacking an in-house financial-crime analytics team. |
| **High-level concept** | Sanctions screening, but for predatory-lending behaviour on payment rails. |

## Why now

Three things moved at once in late 2026:

1. **A published list.** BFIU named the apps in late August 2026, converting an intelligence problem into a matching problem.
2. **A binding directive.** Bangladesh Bank instructed rails to suspend services in September 2026, creating an obligation with a deadline and no tooling.
3. **A payment-aggregator warning.** Bangladesh Bank warned against 22 unlicensed aggregators on 27 September 2026, extending the same obligation one layer down the chain.

A compliance team that is being asked to act within weeks will buy a tool. A compliance team with no deadline will build a spreadsheet.
