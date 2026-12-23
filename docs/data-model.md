# Common Data Model

## Core records
- **Source:** retrievable item with title, publisher, URL, type, publication/capture dates, archive URL and optional content hash.
- **Claim:** atomic proposition about a subject entity. Evidence is stored as individual entries, each linking one source to its locator, excerpt, evidentiary role (SUPPORTS / CONTRADICTS / CONTEXT) and SHA-256 snapshot hash. Related entity IDs make multi-entity propositions explicit.
- **Entity:** canonical organization, government body, university, lab, model, technology, infrastructure asset, policy, program, fund, deployment or standard.
- **Relationship:** typed directed edge between two entities, backed by claims that identify both endpoints.
- **Signal:** dated evidence-backed development linked to claims and entities.
- **Impact:** analytical interpretation linked to claims, assumptions and alternatives.
- **Review:** human decision with reviewer, date, decision, severity and rationale.
- **Conflict:** explicit record preserving competing claims and resolution state.

## ID conventions
SRC-, CLM-, ENT-, REL-, SIG-, IMP-, REV- and CNF- prefixes. IDs are stable and must not encode volatile facts.

## Geography and domains
Entity geography_ids and domain_ids must resolve against config/geographies.json and config/research-domains.json. Current geography codes: USA, CHN, GCC, BHR, KWT, OMN, QAT, SAU and ARE.

## Temporal fields
Keep source publication, event occurrence, policy effective, observation and reviewer assessment dates distinct. A relationship valid_to cannot precede valid_from.

## Integrity rules
Every reference resolves. VERIFIED claims require source-specific evidence, a named reviewer and review timestamp. VERIFIED relationships require VERIFIED claims whose subject/related entity set includes both endpoints. Signals cannot rely on HYPOTHESIS or UNVERIFIED claims. Conflicts are preserved; never silently overwrite or merge candidates.
