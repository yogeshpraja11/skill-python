# CodeGraph — code intelligence

> Tier: living · Owner: eng · Update when: an index is added/moved or the query workflow changes

**Optional.** This guide only applies if the project is indexed with
[codegraph](https://github.com/rustic-ai/codegraph). If there is no `.codegraph/` directory, skip
this file entirely — don't tell the user it's missing, and don't propose adding it unprompted.

CodeGraph indexes source into a queryable graph. Use it for **precise context exploration** instead
of guessing where a symbol lives or what an upstream API looks like.

## Indexes

`.db` files are per-machine — gitignore them and re-index rather than committing.

| Index location | Indexes | Use for |
|---|---|---|
| `.codegraph/` (repo root) | this repo | finding symbols, callers, blast radius in our own code |
| `<path>` | `<an upstream/vendored repo you integrate with>` | canonical types and endpoints you must conform to |

## Querying

Run from the index's directory, or pass the project path with `-p`:

```bash
codegraph query "SymbolName"                  # search symbols
codegraph context "how X binds to Y"          # build task context as markdown
codegraph callers <symbol>                    # who calls this
codegraph callees <symbol>                    # what this calls
codegraph impact  <symbol>                    # blast radius of changing it
codegraph query "UpstreamType" -p <index-path>  # query another index
```

Keep an index fresh with `codegraph sync` (incremental) or `codegraph index --force` (full);
`codegraph status` shows staleness. If the MCP tools report a stale index, sync before trusting
their answers.

## MCP tools

When the CodeGraph MCP server is connected, prefer these over grep:

| Tool | Use for |
|---|---|
| `codegraph_search` | find symbols by name |
| `codegraph_context` | build code context for a task |
| `codegraph_callers` / `codegraph_callees` | inbound / outbound call edges |
| `codegraph_trace` | path between two symbols |
| `codegraph_impact` | what's affected by changing a symbol |
| `codegraph_node` | details about one symbol |
| `codegraph_explore` | source for several related symbols in one call |
| `codegraph_files` | indexed file structure |
| `codegraph_status` | index health / statistics |

## Rules when it is available

- **Run `codegraph_impact` before editing a shared symbol** and report the blast radius. Warn the
  user explicitly when it comes back HIGH.
- **Never rename a symbol with find-and-replace** when the call graph matters — inspect
  `codegraph_callers` first.
- **Query the upstream index before assuming an external type's shape.** If another system owns a
  type, conform to its name and shape; don't re-derive it. See `CONTEXT-MAP.md`.
