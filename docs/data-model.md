# Common Data Model

## Core records

### Source
A retrievable item: title, publisher, URL, source type, publication date, capture date, language and optional archive URL.

### Claim
An atomic proposition about a subject. Required: stable claim ID, statement, subject entity ID, evidence status, source references and creation date. Recommended: precise evidence locator, excerpt, event/effective dates, reviewer and limitations.

### Entity
A canonical organization, government body, university, lab, model, technology, infrastructure asset, policy, program, fund, deployment or standard. Includes aliases, geography, domains and supporting claim references.

### Relationship
A typed directed edge between two entities. Must include supporting claim references and evidence status. Example types: PARTNERED_WITH, INVESTED_IN, RESEARCH_COLLABORATION_WITH, SUPPLIES, DEPLOYS, REGULATES, FUNDS, OPERATES, BUILDS, USES.

### Signal
A dated, evidence-backed development or change, linked to relevant claims and entities.

### Impact
An explicitly analytical interpretation linked to claims, assumptions and alternatives. It is not a factual event record.

### Review
A record of reviewer, date, decision, severity and rationale. Human review is required for release.

## ID conventions
Use stable prefixed IDs:
- SRC-... sources
- CLM-... claims
- ENT-... entities
- REL-... relationships
- SIG-... signals
- IMP-... impacts
- REV-... reviews

IDs must not encode volatile facts such as current company status.

## Geography
Use USA, CHN, GCC, BHR, KWT, OMN, QAT, SAU and ARE. An entity may have one primary jurisdiction and multiple operating geographies. Do not infer headquarters, ownership or nationality from project location.

## Temporal fields
Keep source publication, event occurrence, policy effective, system observation and reviewer assessment dates distinct.

## Integrity rules
Every claim source reference must resolve. Every claim subject must resolve. Every entity claim reference must resolve. Every relationship endpoint and claim reference must resolve. Signals and impacts must reference existing claims. Never silently merge duplicate candidates.
