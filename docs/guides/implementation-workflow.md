# Implementation Workflow

> Tier: living · Owner: eng · Update when: the task vocabulary, contract workflow, or API conventions change

How a story becomes code. This file defines the **task vocabulary** stories are written in, so
`/story-authoring` and `/story-impl` agree on what a task means.

Pick the model that matches how this project works and delete the other.

---

## Model A — Contract-first (recommended for FE + BE features)

The API contract — endpoint shape, request/response types, documented error cases — is designed and
approved **before** any business logic is written and before the frontend starts. Both sides then
implement against a stable surface in parallel, without coordination overhead.

Set `Contract-first: yes` in `harness.config.md §6` to use this.

### Task types

| Label | What it covers |
|---|---|
| `BE: contract` | Route + DRF view + serializers + `@extend_schema`, so the endpoint appears in the OpenAPI schema with real request/response shapes. The view raises `NotImplementedError` (→ 501) so it fails loudly. **No business logic.** |
| `BE: tests` | pytest specs written **before** implementation (red) — service-level for the rules, API-level for auth and status codes. Made green by `BE: implement`. |
| `BE: implement` | Replace the stub with real logic — service, selector, permissions, error mapping. All `BE: tests` pass. |
| `FE: implement` | Regenerate the client from the live schema, then build the React slice. Regeneration is a step *inside* this task, not a separate one. |
| `FE: tests` | Vitest specs for the slice. **Optional** — add for complex logic or non-trivial flows only. |

### Dependency graph

```text
BE: contract  ──── reviewed & approved
                      │
          ┌───────────┴───────────┐
          ▼                       ▼
    BE: tests              FE: implement
          │               (+ FE: tests, if needed)
    BE: implement
```

`BE: contract` is always first — it unblocks everything else. **The frontend never hardcodes a
shape**; it regenerates from the live contract.

### Endpoint design checklist

Before writing any `BE: contract` code:

| Question | Guidance |
|---|---|
| What resource? | Plural noun — `/rooms`, `/bookings`. Never a verb in the path; the method carries the action. |
| What action? | `GET` read · `POST` create · `PATCH` partial update · `PUT` replace · `DELETE` remove. |
| Path or query param? | Path for the identity of one resource (`/rooms/:id`); query for filters, pagination, optional scope. |
| Who can call it? | The `permission_classes` on the view, explicitly — not "whatever `DEFAULT_PERMISSION_CLASSES` happens to be". |
| What errors? | Enumerate every expected failure (400 validation, 403 denied, 404 missing, 409 conflict) and declare each one. |

### Contract done means

- [ ] The endpoint appears in the API docs under the right group.
- [ ] The summary is readable and accurate.
- [ ] Request schema shows every field with a description and an example.
- [ ] Optional fields are marked optional.
- [ ] Response schema shows every field — no empty `{}` placeholder.
- [ ] Every error response appears with the right status code and description.
- [ ] Calling it returns the "not implemented" status, not a 500.

### Conventions to record here

Decided once, globally, so the frontend gets to make exactly one assumption about response shape:

- **Serializer naming and location** — `serializers/<resource>.py`, `<Resource>ReadSerializer` /
  `<Resource>WriteSerializer` when read and write shapes diverge.
- **Pagination class** — set in `REST_FRAMEWORK` settings, not per view.
- **Error envelope** — the custom exception handler's output shape, and which layer maps domain
  exceptions onto it.
- **Date/decimal encoding** — decided in DRF settings; never per-serializer.
- `<anything else every new endpoint re-asks>`

---

## Model B — Vertical slice (simpler; single codebase or shared types)

One task per user-visible increment, top to bottom: data → logic → surface → test. Use when there's
no FE/BE boundary to coordinate across, or when types are shared directly rather than generated.

| Label | What it covers |
|---|---|
| `slice: <name>` | The whole path for one behaviour — schema/model, business logic, surface, and its tests, small enough to review in one sitting. |
| `refactor: <name>` | A behaviour-preserving change, separated so review can be fast. |

Rules: one slice per commit-sized change; each slice leaves the app working; tests land with the
slice, not after it.

---

## Both models

- **Tasks are done strictly in order.** If a task turns out to be wrong, stop and fix the story —
  don't silently reorder.
- **One task in progress at a time**, marked `🔄`.
- **Blocked is a report, not a workaround.** Surface it; don't invent a shape to keep moving.
- The quality gate (`harness.config.md §3`) runs before a story is called done — not before each
  task.
