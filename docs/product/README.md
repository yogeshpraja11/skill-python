# Product Contracts

> Tier: stable · Owner: product/eng · Update when: product behaviour changes

**This folder starts empty. That is deliberate — do not pre-create domain files.**

A product contract describes what the system does in one domain, in the language of the product, not
the code. One file per domain: `auth.md`, `payments.md`, `notifications.md`.

## When a file gets created

When a spec is decomposed (`/to-spec`, or the spec-intake template) or when the first story in a new
domain is written. Not before. A domain doc written ahead of any behaviour is a guess that later
agents will treat as truth.

## What goes in one

| Section | Content |
|---|---|
| Purpose | What this domain is for, in one paragraph |
| Roles | Who interacts with it and what each may do |
| Behaviour | What the system does — the rules, in product terms |
| States | The lifecycle, if the domain has one |
| Invariants | What must always be true |
| Out of scope | What this domain deliberately does not cover |
| Open questions | Decisions not yet made, so nobody invents an answer |

Keep implementation out. How it is built belongs in technical design; why it is built that way
belongs in an ADR.

## The lifecycle rule

Before implementation, these docs describe **intent**. After implementation, these docs **plus the
executable tests** are the living contract. When behaviour changes, the doc changes in the same
piece of work — a product doc that no longer matches the code actively misleads the next agent.

The supplied spec is input material, not the permanent record. Once it has been decomposed into
these files, stop extending the spec and start updating these.
