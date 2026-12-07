# Project guidance — Twenty-Fourth

Read `BRAND-DESIGN-SYSTEM.md` before changing visual design or copy.

## Product context
This is a Filipino vintage-inspired streetwear clothing label. Clothing is the primary business. Keep esports/community references secondary.

## Design rules
- Preserve the official palette: Midnight Black `#171717`, Antique Gold `#B49A62`, Vintage Cream `#E8E4DC`, Concrete Grey `#777B78`.
- Use the approved brand logo assets when available. Do not recreate the logo with text or distort it.
- Favor editorial fashion art direction, confident typography, clear product presentation, and restrained detail.
- Do not copy competitor sites. Use them only as references for brand confidence, storytelling and presentation.
- Avoid fake urgency, invented stock counts, unsupported product claims and placeholder details presented as real.

## Engineering rules
- Keep the existing React + Vite architecture unless a clear need justifies changing it.
- Use GSAP with scoped contexts and clean up ScrollTriggers/tickers on unmount.
- Keep Lenis optional and respect `prefers-reduced-motion`.
- Keep interactions keyboard accessible with visible focus states and semantic controls.
- Preserve mobile shopping functionality; do not hide core actions on small screens.
- Do not claim checkout, newsletter delivery, inventory or payment is live unless integrated and tested.
- Before declaring work complete, run the production build and inspect desktop and mobile layouts if a browser is available.
