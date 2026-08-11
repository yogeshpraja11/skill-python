# Product Specification Template

Use this file as the starting shape for a user-provided product spec. It is
inspired by the structure of OpenAI Symphony's `SPEC.md`, but adapted for this
repository's harness workflow.

After a real project spec is accepted, decompose it into the roots recorded in
`harness.config.md §5` — by default:

- `docs/product/` — one product-contract file per domain,
- `docs/stories/` — epics and story packets (a multi-scope repo uses one story root per scope,
  plus a shared root for cross-cutting work),
- `docs/TEST_MATRIX.md` — the behaviour-to-proof rows,
- `docs/decisions/` — an ADR for each choice that constrains future work.

Do not keep expanding the filled spec as the long-term product contract unless the harness rules are intentionally changed.

Reference: https://github.com/openai/symphony/blob/main/SPEC.md

Input sources:

- Design handoff: 
- Primary design file: 
- Design-support files:
- Backend template codebase:
- Frontend template codebase:



## 1. Status

- Spec status: draft | review | accepted | superseded
- Owner:
- Last updated:
- Source prompt or source document:
- Related decisions:

## 2. Purpose

Describe what the product is, who it is for, and why it should exist.

Keep this section short enough that a new agent can understand the product in
one pass.

## 3. Problem

Describe the current pain, missing workflow, or opportunity.

- Primary problem:
- Existing alternatives:
- Why existing alternatives are insufficient:
- Consequences if this is not built:

## 4. Goals

List concrete outcomes the product must deliver.

| Goal | Success signal |
| --- | --- |
| | |

## 5. Non-Goals

List boundaries that prevent scope drift.

- Item.

## 6. Users And Roles

Define the people, systems, and permission boundaries involved.

| Role | Description | Needs | Permissions |
| --- | --- | --- | --- |
| | | | |

## 7. System Overview

Explain the system at a high level before implementation details.

- Product surfaces: browser | mobile | desktop | CLI | API | worker | service
- Primary workflow:
- Core domains:
- Runtime assumptions:
- Deployment assumptions:

Optional diagram:

```text
user or system
  -> surface
  -> application behavior
  -> storage or external system
  -> observable result
```

## 8. Primary Workflows

Describe end-to-end behavior from the user's point of view.

### Workflow: Name

- Actor:
- Trigger:
- Preconditions:
- Main path:
- Alternate paths:
- Failure states:
- Completion signal:
- Validation proof:

## 9. Domain Model

Name the important product concepts and their relationships.

| Concept | Meaning | Key fields | Relationships | Invariants |
| --- | --- | --- | --- | --- |
| | | | | |

## 10. State Model

Describe statuses, transitions, and rules for stateful records.

| Entity | State | Allowed transitions | Guard conditions | Side effects |
| --- | --- | --- | --- | --- |
| | | | | |

## 11. Data And Storage

Describe data that must be persisted, retained, imported, exported, or deleted.

- Records:
- Retention:
- Deletion behavior:
- Import/export behavior:
- Backfill or migration needs:
- Sensitive data:

## 12. Configuration

Document configuration that changes behavior across environments or tenants.

| Setting | Purpose | Default | Required? | Validation |
| --- | --- | --- | --- | --- |
| | | | | |

## 13. External Systems

Document provider, API, webhook, file, email, payment, queue, or cloud service
dependencies.

| System | Direction | Contract | Failure handling | Test strategy |
| --- | --- | --- | --- | --- |
| | inbound | | | |
| | outbound | | | |

## 14. Security And Access

Describe identity, authorization, data exposure, and audit requirements.

- Authentication model:
- Authorization model:
- Tenant or workspace isolation:
- Sensitive operations:
- Audit records:
- Privacy constraints:
- Abuse or rate-limit concerns:

## 15. Observability

Define what operators need to see when the system runs.

- Logs:
- Metrics:
- Traces:
- Alerts:
- Audit trail:
- Admin or support views:

## 16. Error Handling

Define expected failure behavior.

| Failure | User-visible behavior | System behavior | Recovery path |
| --- | --- | --- | --- |
| | | | |

## 17. Validation Plan

Map intended behavior to proof before implementation begins.

| Layer | Required proof | Notes |
| --- | --- | --- |
| Unit | | |
| Integration | | |
| E2E | | |
| Platform | | |
| Release | | |

## 18. Rollout And Operations

Describe how the product should be introduced and operated.

- Release strategy:
- Feature flags:
- Migration or setup steps:
- Rollback plan:
- Support playbook:
- Operational ownership:

## 19. Risks And Tradeoffs

| Risk | Impact | Mitigation | Decision needed? |
| --- | --- | --- | --- |
| | | | |

## 20. Open Questions

| Question | Owner | Needed by | Resolution |
| --- | --- | --- | --- |
| | | | |

## 21. Harness Decomposition

Use this section to turn the accepted spec into harness artifacts.

### Product Docs To Create

| File | Purpose | Source sections |
| --- | --- | --- |
| `docs/product/overview.md` | Product overview and user value | |

### Candidate Epics

| Epic | Description | Source sections | Status |
| --- | --- | --- | --- |
| E01 | | | unsliced |

### First Story Candidates

- Story:
  - Source sections:
  - Product docs:
  - Validation:
  - Risk flags:

### Decisions To Record

- Decision:
  - Why it matters:
  - Target file under `docs/decisions/`:

### Test Matrix Seeds

| Story | Contract | Unit | Integration | E2E | Platform |
| --- | --- | --- | --- | --- | --- |
| TBD | | no | no | no | no |

## 22. Change History

| Date | Change | Author | Notes |
| --- | --- | --- | --- |
| YYYY-MM-DD | Initial draft | | |
