# Quality Gates and Release Policy

## Gate 1 — Source integrity
- Source URL uses HTTP(S); archive URL is retained when available.
- Publisher, source type and publication date are identified or explicitly unknown.
- Source-specific evidence stores locator, excerpt, role and snapshot SHA-256.

## Gate 2 — Claim integrity
- Claim is atomic, relevant and temporally precise.
- VERIFIED requires at least one evidence item, named reviewer and review timestamp.
- Contradictory evidence is preserved as CONTRADICTS and/or a Conflict record.

## Gate 3 — Entity integrity
- IDs are unique; canonical names are checked for duplicates.
- Geography and domain IDs resolve to controlled configuration.
- MERGED entities identify an existing merge target.

## Gate 4 — Relationship integrity
- Both endpoints and claims resolve.
- Supporting claims identify both endpoints.
- VERIFIED relationships cannot rely on non-VERIFIED claims.
- Self-edges, duplicate/reversed duplicate edges and invalid date ranges are rejected.

## Gate 5 — Signal and impact integrity
- Signals are dated and cannot rely on HYPOTHESIS or UNVERIFIED claims.
- Impacts remain interpretations with explicit assumptions and alternatives.

## Gate 6 — Release review
- Schema and referential integrity pass.
- Review records identify reviewer, decision, severity and rationale.
- Unresolved conflicts remain visible. Blockers prevent publication.

## Severity
BLOCKER: fabricated/missing source, invalid reference, unsupported material relationship, unsafe URL or privacy/security issue.
MAJOR: ambiguous claim, missing date, unresolved material conflict or duplicate entity.
MINOR: incomplete non-material metadata.
ADVISORY: wording or formatting.
