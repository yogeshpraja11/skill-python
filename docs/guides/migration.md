# Migrations & Contract Changes

> Tier: living · Owner: eng · Update when: the migration flow or the codegen pipeline changes

Two workflows that break things when done out of order: **Django migrations** and **React↔Django
contract changes**. Both are "change the source, regenerate the derivatives, verify" — never the
reverse.

## Database migrations

### Creating one

```bash
uv run python api/manage.py makemigrations <app>
```

Rules:

- **Generated migrations get reviewed, not trusted.** Read the file before running it. Django
  routinely proposes a `RemoveField` + `AddField` pair for what you meant as a rename — that drops
  the column's data. Hand-write the `RenameField` instead.
- **Never edit a migration that has run anywhere but your machine.** Write a new one.
- **A migration that loses data needs a plan** — a backfill, a two-phase deploy, or an explicit
  decision from the user. Say so before writing it.
- **Schema and data migrations stay separate.** A `RunPython` backfill in the same file as the
  schema change can't be re-run or rolled back independently.
- **Name it for what it does**, not for the story it came from: `0007_add_facility_archived_at`, not
  `0007_us_8_9`.
- **`makemigrations --check --dry-run` belongs in CI.** A model change without its migration should
  fail the build, not surface on someone else's machine.

### Running

```bash
uv run python api/manage.py migrate
uv run python api/manage.py showmigrations           # what's applied
uv run python api/manage.py migrate <app> <number>   # roll back to a specific migration
uv run python api/manage.py flush                    # DESTRUCTIVE — wipes all data
```

### Two-phase changes

Renaming or dropping a column that running code still reads breaks the deploy. Split it:

1. **Expand** — add the new field (nullable), write to both, read from the old.
2. **Migrate** — backfill in a separate data migration, then switch reads to the new field.
3. **Contract** — stop writing the old field, then drop it in a later deploy.

Anything the app reads at request time needs this. Say which phase a story is in.

Adding an index or a `NOT NULL` to a large table locks it — use `AddIndexConcurrently` and a
validated constraint rather than blocking writes during the deploy.

## Contract changes (React ↔ Django)

The DRF serializer is the source of truth. The order that keeps the two sides in sync:

1. **Change the contract source** — the serializer, the view, and any `@extend_schema` annotation.
   Never the generated client.
2. **Regenerate the schema and verify it actually changed:**
   ```bash
   uv run python api/manage.py spectacular --file schema.yml
   ```
   If the schema didn't change, nothing downstream will either — usually a missing or wrong
   `@extend_schema`.
3. **Regenerate the frontend client:**
   ```bash
   pnpm --dir web codegen
   ```
4. **Fix the type errors** in React code. Type errors here are the feature working as intended —
   they are the list of call sites that need attention. Suppressing them defeats the whole pipeline.
5. **Run both quality gates** before declaring done (`docs/guides/commands.md`).

### Breaking a published contract

If a client you don't control consumes it, additive-only is the default: new optional fields, new
endpoints. A breaking change needs a version, a deprecation window, or an explicit decision from
the user — and an ADR.

## Rollback

| Change | How to undo it |
|---|---|
| Migration | `migrate <app> <previous_number>` if the migration is reversible; otherwise restore from backup. Check reversibility **before** deploying, not after |
| Data migration | Only if you wrote the reverse `RunPython`. If you didn't, the answer is "restore from backup" — decide whether that's acceptable first |
| Contract change | Revert the serializer, regenerate the schema and client, redeploy both sides |

Know the answer before you run the thing, not after.

