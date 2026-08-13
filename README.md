# Skillpath

Junior-dev assignment: Framer landing page for a fake learning platform, with a **React code component** that loads live course data (skeletons, search, price sort, retry, refundable badge).

## Repo layout

| Path | Purpose |
| --- | --- |
| [`framer/Courses.tsx`](framer/Courses.tsx) | Paste this into Framer as a code component |
| [`check.mjs`](check.mjs) | Asserts price math (`199900` paise → ₹1,999) |
| [`FRAMER.md`](FRAMER.md) | Step-by-step: blank site → publish |
| [`SUBMISSION.md`](SUBMISSION.md) | Form copy + ≤200 word note |

## Quick check

```bash
node check.mjs
```

## API

- `GET https://syncsphere-hiv6.onrender.com/assignment/course-data`
- `GET https://syncsphere-hiv6.onrender.com/assignment/country-code`

Both can return 404/500 on purpose (~1/3). Only GET is supported.
