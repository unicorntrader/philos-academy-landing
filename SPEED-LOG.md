# Speed log

Target: main content shows in under 2.5s on slow 4G with a 4x CPU slowdown.
Rerun weekly with `node scripts/speed.mjs`. All figures are medians of 3 Lighthouse runs.

## 2026-12-24, live site, before any change

| Page | Main content | Fully loaded | Layout shift | Weight |
|---|---|---|---|---|
| / | 3.23s | 3.25s | 0.006 | 737 KB |
| /modules | 1.74s | 3.94s | 0.020 | 4040 KB |
| /faq | 1.70s | 1.70s | 0.000 | 165 KB |

## 2026-12-24, homepage changes, measured on a local server (commit 936ed8b)

Local times are not comparable with live times; compare rows in this table only.

| Change | Main content | Fully loaded | Layout shift | Weight |
|---|---|---|---|---|
| Before | 4.03s | 4.11s | 0.007 | 743 KB |
| WebP owl logo (80 KB to 22 KB), lazy load hidden hero cards | 2.94s | 2.96s | 0.006 | 385 KB |
| Remove unused X script. Gallery images then downloaded in full, so slower | 3.50s | 3.57s | 0.007 | 534 KB |
| Load gallery images only near the gallery | 2.88s | 2.89s | 0.007 | 226 KB |

Not yet measured live. Possible next step: load the fonts without the blocking Fontshare stylesheet.
