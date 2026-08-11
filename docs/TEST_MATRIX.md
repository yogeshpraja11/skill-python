# Test Matrix

> Tier: living · Owner: eng · Update when: a story changes status, or its proof changes

Maps product behaviour to proof. **Do not mark a row implemented until tests or validation evidence
actually exist** — a row that claims proof it doesn't have is worse than an empty matrix.

## Status values

| Status | Meaning |
| --- | --- |
| planned | Accepted as intended behaviour, not implemented |
| in_progress | Actively being built |
| implemented | Implemented and proof exists |
| changed | Contract changed after an earlier implementation |
| retired | No longer part of the product contract |

## Matrix

| Story | Contract | Unit | Integration | E2E | Platform | Status | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| _(none yet)_ | Add a row when a story packet is created | no | no | no | no | planned | none |

Story column: the path to the story packet. Evidence column: what was run and what it proved —
a link to the story's Evidence section is fine, "tests pass" is not.

## Evidence rules

- **Unit** proof covers pure domain and application rules.
- **Integration** proof covers backend enforcement, data integrity, provider behaviour, jobs, and
  service contracts.
- **E2E** proof covers user-visible flows end to end.
- **Platform** proof covers only what cannot be proven lower down — shell, deployment, mobile,
  desktop, runtime behaviour.
- A story can be `implemented` without every proof column filled **if the story packet explains
  why**. "We ran out of time" is an explanation; silence is not.
- A blocked proof is a row in `docs/HARNESS_BACKLOG.md`, not an empty cell.
