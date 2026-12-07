---
paths:
  - "lib/llm.ts"
  - "lib/prompts.ts"
  - "lib/enrichment.ts"
  - "lib/wine-knowledge.ts"
  - "lib/vision.ts"
  - "lib/memory.ts"
  - "lib/rag.ts"
  - "app/api/chat/**"
  - "app/api/enrichment/**"
---

# LLM and prompt rules

- Check current model IDs, parameters and SDK usage against up-to-date documentation before changing `lib/llm.ts`. The model names in the file today are outdated; do not copy them into new code.
- New model calls use the provider's official SDK and structured output validated against a schema. Do not parse JSON out of free text with a regular expression.
- Two tiers: a strong model for offline enrichment (run in batch, cost per bottle is paid once), a fast model with streaming for the table.
- Facts about a wine come from the data passed in the prompt. The model may explain and describe; it must not supply wines, prices, awards or guide ratings from memory.
- Enrichment prompts must allow "unknown" and the code must store it as `NULL`.
- Write prompts as plain explanations of the task and its reasons. Avoid capitalised prohibitions and long lists of forbidden phrases: current models follow calm instructions better.
- Chat history sent to the model contains only user and assistant roles and is length-limited; keep `sanitizeChatHistory` in the path.
- A prompt change is not done until it has been checked against real cases. Once the evaluation set exists, run it; until then, test by hand on a venue list and say so.
