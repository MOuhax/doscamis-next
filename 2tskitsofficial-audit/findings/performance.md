# 5. Performance — 55/100 (lab only, mobile, Lighthouse 12)

| Page | Perf | LCP | TBT | CLS | Weight |
|---|---|---|---|---|---|
| Home | 75 | **5.9 s** | 200 ms | 0 | 1.86 MB |
| Product | 67 | **8.1 s** | 150 ms | 0 | 1.60 MB |
| Shop | 64 | **7.1 s** | 390 ms | 0 | 1.66 MB |

- **Product LCP: 2.7 s of element render delay.** The image arrives quickly (load delay plus duration is about 340 ms) but is painted late. The main image is inside a client-side Swiper (`ProductDetails.tsx:250-270`), so it waits for hydration. Fix: render the first image as a plain server `<Image priority>` and mount Swiper on top after hydration.
- **Shop LCP image is `loading="lazy"`.** The first row of product cards should be `priority`/eager.
- **Footer Instagram images (`/instagram/footer*.webp`) are served at full size into 116×145 slots.** This wastes about 458 KB on every page. Use `next/image` with `sizes`.
- About 128 KB of unused JS per page. Third-party code (Meta Pixel, GA) blocks the main thread for 200–310 ms.
- CLS is 0 everywhere, which is excellent.
- Field data (CrUX) isn't available yet: the PSI quota was used up, and the domain is new. Re-run it once the quota resets.
