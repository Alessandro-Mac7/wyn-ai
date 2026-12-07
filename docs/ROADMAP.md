# WYN — Roadmap

Updated: 2026-12-07

## Direction

WYN is a tool for the restaurateur, used by the guest at the table. Its advantage is data a general assistant does not have: the venue's real list, and a registry where every bottle has a precise, sourced profile and pairings worked out with a sommelier's method.

## Sequence

1. **Shared wine registry.** Producer, label and vintage separated from the venue's list entry; sensory profile on numeric scales; a source for every field. Plan: `plans/PLAN-012-wine-registry.md`.
   Blocked on the owner defining: profile scales, aroma vocabulary, pairing method.
2. **Enrichment pipeline with sources.** Strong model in batch, structured output, sample of 500 labels reviewed by the owner before scaling.
3. **Pairing engine.** Dish profile against wine profile, scored by rules; the model explains the choice instead of making it.
4. **New table flow.** Guided choices (dish, budget, taste) leading to three bottles at different price points; chat stays available underneath. Streaming responses. Prompts rewritten here, once they receive pre-selected wines.
5. **New visual identity.** Positioning, logo, colours and type, then only the screens that survive: table flow, venue list, admin dashboard.
6. **Restaurateur dashboard data.** What guests ask for, which wines are recommended, which do not move.

Items 1 and 5 run in parallel.

## Validation, not yet done

No venue is known to be using the product. Before investing beyond item 2, put the venue flow in front of three to five restaurants and measure scans, sessions that reach a recommendation, and effect on bottles sold.

## Later

- Wine list certification (`plans/STRATEGY-WYN-WINE-LIST-CERTIFICATION.md`). Depends on verified guide ratings, which the registry does not yet provide.
- Staff mode: the same sommelier for waiters.

## Dropped

- General wine chat and its prompts (removed December 2026).
- Native app shell; the PWA is enough.
- Role-based agent workflow and per-feature plan documents.
