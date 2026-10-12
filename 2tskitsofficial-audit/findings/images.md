# 6. Images — 75/100
- 0 images missing `alt`. The empty `alt=""` are decorative or duplicate card images, which is fine.
- Images are served through `next/image` from Cloudinary, mostly lazy-loaded below the fold.
- The homepage banner is requested at `w=3840`. Check that `sizes` is set so mobile gets about 828 px.
- Footer Instagram grid images are oversized (see §5).
