# Skillpath — submission copy

Paste / adapt this into the hiring form document.

## Links

| Item | Value |
| --- | --- |
| Published Framer site | _paste your `*.framer.website` URL after publish_ |
| Code | _public GitHub repo URL for this project, or a Gist of `framer/Courses.tsx`_ |
| AI chat | _Cursor share link for this conversation_ |

## What AI I used

**Cursor** (Composer). AI drafted the first version of the Framer code component (fetch + layout + property controls). I own and can explain: price units (`pricePaise` / `priceUsdCents` ÷ 100), the four UI states, `Promise.allSettled` so a failed country call does not kill the course grid, fallback currency + note when region detection fails, AbortController on retry, client-side search/sort vs fetch state, and why we used a code component instead of Framer Fetch (Fetch cannot loop arrays into a grid).

## Note (≤200 words)

The hard part is not the hero — it is a flaky API and money units. Courses and country are fetched with GET only, in parallel via `Promise.allSettled`. If courses fail, you get a clear error and **Retry**, never a blank section or a raw stack. Loading uses skeleton cards in the same grid, not a spinner. If courses succeed and country fails, cards still render using the designer’s **Fallback currency** control, with a short note that region could not be detected. Prices divide paise/cents by 100 and format with `Intl` (`₹1,999` / `$39.99`). Extra card field is **mainCategory**; **Refundable** only shows when true. Search filters name/description/category; sort uses the visible currency’s minor units. Grid is 3 / 2 / 1 via CSS. Property controls: accent color and fallback currency.

With two more days I’d add a short TTL of the last successful course list so a later 500 does not wipe cards — without caching country, so the IN/US flip still shows. Stuck points: Framer publish on a free account, and Render cold starts. Not happy yet with how little the empty-search state says beyond “no match.”
