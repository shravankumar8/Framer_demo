# Paste into Framer (Skillpath)

You do the account and publish clicks. This file is the checklist.

## 1. Account + blank site

1. Go to [framer.com/signup](https://www.framer.com/signup) and create a free account.
2. **New project** → start from a **blank** canvas (no marketplace template — that fails the assignment).
3. Rename the project to **Skillpath**.

## 2. Code component

1. Open the **Assets** panel → **Code** → **Create Code File**.
2. Name it `Courses`.
3. Delete the starter content. Paste everything from [`framer/Courses.tsx`](framer/Courses.tsx).
4. Save. Open the split preview if you want to see loading / error / cards against the live API (it fails on purpose sometimes — use **Retry**).

## 3. Page layout (desktop first)

Build three sections as **Stacks** on the Desktop breakpoint. Keep layers clean: `Hero` / `Courses` / `Footer`.

### Hero

- Stack (vertical), full width, comfortable padding.
- Headline: `Learn a skill. Then actually use it.`
- One subline: e.g. `Short courses with systems you can run this week.`
- One button: `Browse courses` — set link to the Courses section (page scroll / section link).

### Courses

- Heading text: `Courses`.
- Drag **Courses** from Assets → Code onto the page under the heading.
- Select the component → set **Width** to **Fill** (or Fit Content / Fill so it stretches). Height should stay content-driven (`auto`).
- In the right panel you should see:
  - **Accent** (color)
  - **Fallback currency** (India ₹ / US $)

### Footer

- Stack with three text links: `About`, `Courses`, `Contact` (links can be `#` or page sections).
- Copyright line: `© 2026 Skillpath`.

## 4. Breakpoints

1. Add **Tablet** (810) and **Phone** (390) if they are not there.
2. On tablet/phone: stack hero content vertically; tighten padding; footer links can wrap or stack.
3. The course **grid is CSS inside the code component** (3 → 2 → 1). Still preview all three widths and confirm cards do not overflow.

## 5. Publish

1. **Publish** (top right). Free `*.framer.website` URL is fine.
2. Open the published URL in a private window. Confirm:
   - Skeleton cards appear while loading (never a blank section)
   - Cards or error + Retry
   - Prices look like **₹1,999** / **$39.99**, not ₹1,99,900
   - Phone layout is one column

## 6. After publish

Copy the URL into [`SUBMISSION.md`](../SUBMISSION.md). Push this repo (or a Gist of `Courses.tsx`) and share the Cursor chat link on the form.
