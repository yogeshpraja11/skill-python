# Decision Records (ADRs)

> Tier: append-only · Owner: eng · Update when: never in place — add a new ADR instead

Why the important choices were made. An ADR exists so that six months later nobody re-litigates a
settled question from scratch, and nobody silently reverses it either.

## Conventions

- **File name:** `NNNN-kebab-case-title.md`, numbered sequentially from `0001`.
- **Numbers are immutable.** Never renumber. Gaps are normal — a rejected draft keeps its number.
- **Append-only.** Never edit an accepted ADR to change its decision. Write a new one that
  supersedes it, and add a `Superseded by 00NN` line to the old one.
- **Template:** `docs/templates/decision.md`.
- **Link it** from the doc it affects. An ADR nobody can find from the code has no effect.

## When to write one

Write an ADR when a choice:

- constrains future work (a framework, a data model, an integration pattern),
- was contested, or had a plausible alternative worth recording,
- would look arbitrary to someone reading the code later,
- or reverses an earlier decision.

Don't write one for a choice that the code makes obvious, or for a preference with no consequence.

## Scoped ADRs

A repo with several products may keep cross-cutting ADRs in one root and product-scoped ones per
product. Disambiguate by path — `ADR platform/0001` vs `ADR web/0001` — because both sequences start
at `0001`. Record the roots in `harness.config.md §5`.

## Items

_(none yet)_
