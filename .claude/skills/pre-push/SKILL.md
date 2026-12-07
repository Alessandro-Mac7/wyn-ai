---
name: pre-push
description: Run this project's checks before pushing or opening a pull request - lint, type check, unit tests and production build.
---

# Checks before pushing

Run in this order and stop at the first failure:

```bash
npm run lint
npx tsc --noEmit
npx vitest run
npm run build
```

- Lint errors and type errors block the push. Lint warnings do not, but list them.
- If a check fails, show the relevant output, fix the cause, and run the whole sequence again from the start.
- Report the result of each step plainly, including any step that was skipped and why.
- Do not push. Pushing happens only when the owner asks for it.
