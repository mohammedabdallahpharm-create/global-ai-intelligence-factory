# Implementation Blueprint

**Project:** Global AI Intelligence Factory (GAIF)  
**Version:** 0.1.0  
**Status:** Architecture foundation

## Mission
Build a repeatable, evidence-first production system that discovers, structures, verifies, connects and monitors information about AI ecosystems.

## Products
- America AI Ecosystem Explorer
- China AI Ecosystem Explorer
- GCC AI Ecosystem Explorer, including a dedicated UAE layer

## Outcomes
1. Source-linked registry of organizations, institutions, models, technologies, infrastructure, policies, investments, research and deployments.
2. Evidence-backed relationship graph.
3. Dated signal register separating events from interpretation.
4. Traceable research and review history.
5. Geographic views and comparative analysis.
6. Repeatable update workflow with quality gates.

## Scope
Initial geographic scope: United States, China and all six GCC member states. UAE receives a dedicated sub-view and deeper analysis. Cross-border relationships are included only when supported by evidence.

Out of scope for the first release: exhaustive coverage, predictive country rankings, autonomous publication, and unsupported strategic-intent claims.

## Shared record types
| Record | Purpose |
|---|---|
| Entity | Organization, institution, model, technology, facility, policy or program |
| Source | Document or source item supporting claims |
| Claim | Atomic factual assertion with evidence and status |
| Relationship | Typed connection between two entities, supported by claims |
| Signal | Dated development or change worth monitoring |
| Impact | Interpretation of possible consequences, linked to evidence and assumptions |
| Review | Human or automated quality-control event |

**Critical decision:** evidence is attached to individual claims. A verified entity can still have unverified attributes or relationships.

## Geographic hierarchy
- USA — United States
- CHN — China
- GCC — regional grouping
  - BHR — Bahrain
  - KWT — Kuwait
  - OMN — Oman
  - QAT — Qatar
  - SAU — Saudi Arabia
  - ARE — United Arab Emirates

Use ISO alpha-3 country codes. GCC is a project-defined region, not a sovereign country.

## Research lifecycle
1. Discover candidate entities, events and documents.
2. Capture source metadata and evidence locators.
3. Extract atomic claims.
4. Classify record type, geography and domain.
5. Verify claims, preferring primary sources.
6. Resolve entity identity and duplicates.
7. Connect entities through typed, evidence-backed relationships.
8. Analyze signals and potential impacts, preserving uncertainty.
9. Review against quality gates.
10. Publish approved records.
11. Monitor sources and revisit records when evidence changes.

## Agent roles
Orchestrator; discovery; source analyst; claim extractor; entity resolver; relationship analyst; signal analyst; impact analyst; verification agent; data steward; human editor. These are logical roles and need not be separate deployed services.

## Delivery phases
- **Phase 0 — Foundation:** schemas, controlled vocabularies, source hierarchy, review policy and CI.
- **Phase 1 — Pilot:** small balanced dataset across all three domains; validate source-to-claim-to-entity-to-relationship flow.
- **Phase 2 — Expansion:** expand USA and China; cover six GCC states; deepen UAE; add monitoring.
- **Phase 3 — Explorers:** shared UI, filters, relationship graph, signal timelines and comparative views.
- **Phase 4 — Continuous intelligence:** scheduled discovery, change detection, review queues, versioned snapshots and reports.

## Success measures
Track source coverage, directly evidenced relationships, duplicate rate, schema pass rate, correction rate, review freshness and time from discovery to verified publication. Set targets after the pilot establishes a baseline.
