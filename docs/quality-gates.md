# Quality Gates and Release Policy

## Gate 1 — Source integrity
- URL resolves or an archived copy is documented.
- Publisher, source type and publication date are identified (or explicitly unknown).
- Source is relevant to the claim.
- Access and reuse are permitted.

## Gate 2 — Claim integrity
- Claim is atomic and unambiguous.
- Evidence locator is precise enough to re-check.
- Status matches what the source establishes.
- Dates and milestones are not conflated.
- Contradictory evidence is recorded.

## Gate 3 — Entity integrity
- Identity is established sufficiently.
- Stable ID is unique.
- Name variants and aliases are recorded.
- Headquarters, jurisdiction and operating geography are not conflated.
- Duplicate candidates are checked.

## Gate 4 — Relationship integrity
- Both endpoints resolve.
- Type is controlled.
- At least one supporting claim is linked.
- Direction and time scope are correct.
- No relationship is inferred from mere association.

## Gate 5 — Signal and impact integrity
- Signal has a dated event or documented change.
- Signal is distinct from interpretation.
- Impact links evidence and states assumptions.
- Alternatives and limitations are noted where material.

## Gate 6 — Release review
- Schema and referential integrity pass.
- High-impact or sensitive claims receive human review.
- Reviewer and review date are recorded.
- Corrections and unresolved conflicts are visible.
- Release notes describe material changes.

## Severity
- **Blocker:** fabricated/missing source, invalid reference, unsupported material relationship, misleading operational status, privacy/security issue.
- **Major:** ambiguous claim, missing date, unresolved material conflict, duplicate entity.
- **Minor:** incomplete metadata that does not change interpretation.
- **Advisory:** wording, formatting or optional metadata.

Blockers must be resolved before publication. Major issues must be resolved or excluded. Minor and advisory issues may be tracked with owner and due date.
