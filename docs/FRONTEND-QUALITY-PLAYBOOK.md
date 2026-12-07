# Frontend Quality Playbook — Twenty-Fourth

This playbook combines the user's design references and agent-skill resources into a repeatable workflow for improving the Twenty-Fourth storefront.

## Non-negotiable brand direction

- Positioning: Filipino vintage-inspired streetwear.
- Brand line: **VINTAGE CHARACTER. MODERN IDENTITY.**
- Palette: Midnight Black `#171717`, Antique Gold `#B49A62`, Vintage Cream `#E8E4DC`, Concrete Grey `#777B78`.
- Clothing is the product focus. Community/esports references remain secondary.
- Preserve approved logo artwork. Never invent or distort a logo.
- Do not copy reference-site layouts, imagery, or code.
- Use original or licensed product and campaign photography.
- Do not publish sample prices, false scarcity, unsupported product claims, or non-working checkout/newsletter promises as real.

## Design research sources

Use these as research and critique references, not as automatic templates:

- [Jiro](https://jiro.build/) and [Jiro Builder](https://jiro.build/build): inspect relevant storefront sections and implementation prompts. Rebuild only the useful pattern in the existing React/Vite codebase; do not paste a whole unrelated template.
- [Godly](https://godly.website/): study art direction, typography, transitions, and distinctive visual hierarchy.
- [Land-book](https://land-book.com/): compare landing-page structures and merchandising patterns.
- [Font in Logo](https://fontinlogo.com/): research type references. Verify font licensing and choose a readable, licensed alternative rather than assuming a logo font is available for web use.

## Agent skills and when to use them

| Resource | Apply to this project? | Use |
| --- | --- | --- |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Yes, when available in the coding environment | Generate/check a coherent design system, responsive patterns, typography, and UX guidance. |
| [Emil Kowalski skills](https://github.com/emilkowalski/skills) | Yes | Design interactions, decide where motion helps, audit animation quality/performance, and remove unnecessary motion. |
| [React Bits](https://github.com/DavidHDev/react-bits) | Selectively | Borrow individual text, background, and interaction components only when they improve the brand experience; check dependencies, accessibility, and bundle impact first. |
| [Impeccable](https://github.com/pbakaus/impeccable) | Yes, when available | Use as a design critique and frontend polish pass for hierarchy, spacing, copy, and visual consistency. |
| [GSAP](https://gsap.com/) + [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) | Yes, already installed | Keep motion scoped to the page/component, animate transforms and opacity where practical, and clean up contexts/triggers on unmount. |
| [Lenis](https://github.com/darkroomengineering/lenis) | Selectively, already installed | Keep smooth scrolling optional; disable it for reduced-motion preferences and preserve native scrolling behavior. |
| [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills) | Yes | Apply React best practices, web design/accessibility review, and Vercel performance review when deployment metrics are available. |
| [Expo skills](https://github.com/expo/skills) | Selectively | Use only if a React Native/Expo companion app is created. Not a direct fit for this React/Vite website. |
| [SwiftUI Agent Skill](https://github.com/twostraws/SwiftUI-Agent-Skill) | No, not for this website | Reserve for a future native SwiftUI iOS application. |
| [Font in Logo](https://fontinlogo.com/) | Research only | Explore typographic references; verify font licensing and choose a suitable web font rather than assuming a logo font is available. |

Existing project technologies:
- React + Vite for the application.
- GSAP + ScrollTrigger for carefully scoped animation.
- Lenis only when motion preferences allow.
- Lucide React for consistent interface icons.

Do not add another animation or UI library without a clear requirement and bundle/accessibility review. Expo skills are not applied to this React/Vite web app; SwiftUI guidance is reserved for a native Apple app.


## Brand and interaction references

### Reference websites

- [KNS Esports](https://officialknsesports.com/): supplied as a reference for a cohesive identity and community-facing presentation. The site could not be inspected reliably during this pass, so no specific layout or interaction is treated as verified.
- [Tyrant Esports](https://tyrantesports.com/): useful reference for confident brand positioning, a clear origin story, editorial storytelling, and a collection archive. Adapt the storytelling structure only; Twenty-Fourth remains an apparel-first brand and must not copy Tyrant's esports identity, assets, or page design.

### Skills and implementation guidance

- [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill): apply its priority order—accessibility, touch interaction, performance, responsive layout, typography/color, motion, forms, and navigation. Full searchable skill assets are not bundled in this repository unless installed through the Codex skill workflow.
- [Emil Kowalski Skills](https://github.com/emilkowalski/skills): use motion only where it clarifies hierarchy or feedback; favor intentional easing, interruptible interactions, and reduced-motion support.
- [Vercel Web Design Guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines): check semantic controls, labels, focus states, reduced motion, image dimensions/loading, form autocomplete, and mobile safe areas.
- [GSAP](https://github.com/greensock/GSAP) and [Lenis](https://github.com/darkroomengineering/lenis): already present in the project; do not add overlapping animation libraries.
- [React Bits](https://github.com/DavidHDev/react-bits): use only individual components that fit the editorial direction and can be made accessible without unnecessary dependencies.
- [Impeccable](https://github.com/pbakaus/impeccable): use as a design critique pass for hierarchy, spacing, typography, and consistency when available in the coding environment.

These are reference and review frameworks, not a requirement to install every library. Keep the storefront lean and use the existing React/Vite, GSAP, Lenis, and Lucide stack unless a concrete need justifies a change.

## Improvement workflow

1. **Inspect** — read `AGENTS.md`, this playbook, and `BRAND-DESIGN-SYSTEM.md`; inspect the actual components and current behavior.
2. **Research** — use Jiro, Godly, and Land-book to compare relevant patterns. Record what to borrow conceptually and what must remain unique to Twenty-Fourth.
3. **Plan** — define the user problem, target section, expected behavior, responsive states, accessibility requirements, and acceptance checks before coding.
4. **Build** — implement the smallest cohesive change in the existing React/Vite architecture. Keep interactions semantic and keyboard operable.
5. **Polish** — use Emil's animation guidance for purposeful motion; avoid animation that delays content or creates visual noise.
6. **Review** — use Vercel's React and web-design guidance to check performance, accessibility, images, forms, touch targets, and layout stability.
7. **Validate** — run `npm run build`; inspect desktop, tablet, and mobile; test keyboard navigation, Escape behavior, reduced motion, empty states, and long content.
8. **Report honestly** — list files changed, tests actually run, known limitations, and any content/assets still needed.

## Priority backlog

### P0 — Launch credibility
- Replace all Unsplash imagery with Twenty-Fourth-owned or licensed product/campaign photos.
- Replace sample products, sample prices, fit/color details, and placeholder contact/social destinations with approved information.
- Connect real inventory, size/variant selection, checkout/payment, shipping information, and order confirmation before calling the storefront transactional.
- Connect newsletter signup to a real provider and add a clear privacy notice.
- Add real favicon, approved logo assets, social preview image, and final SEO metadata.

### P1 — Shopping experience
- Add product detail pages or robust product dialogs with size selection, variant availability, size guide, care details, and clear delivery/returns information.
- Persist a shopping bag only after the data model and privacy expectations are defined.
- Add collection sorting, empty states, product search only if catalog size warrants it.
- Make product imagery consistent and provide responsive image sizes and meaningful alt text.

### P1 — Accessibility and responsive quality
- Verify focus order, dialog focus management/return, Escape handling, visible focus, contrast, reduced motion, screen-reader labels, and keyboard operation.
- Test 320px through wide desktop layouts, safe areas, sticky navigation, and touch target sizes.
- Avoid hover-only actions; keep mobile actions discoverable.

### P2 — Brand storytelling and visual polish
- Build a coherent campaign photography system: editorial hero, product details, fabric/finish close-ups, and lifestyle imagery.
- Add a considered collection story and journal content only when real editorial material exists.
- Refine typography, spacing, and transitions through repeated screenshot review rather than adding effects indiscriminately.

### P2 — Performance and quality
- Prefer optimized local/WebP/AVIF imagery with explicit dimensions and lazy loading below the fold.
- Animate transform/opacity where possible; avoid expensive scroll-linked effects.
- Review bundle size and remove unused dependencies.
- Add automated checks for build, linting, and critical interactions when the project is ready for them.

## Current prototype truth

The current storefront is a front-end brand and collection preview. The shopping-bag shell persists locally, but purchasing is disabled while launch pricing, sizes, and availability are unconfirmed. Checkout, payment processing, inventory, customer accounts, and newsletter delivery are not connected. Product imagery and product information are sample content. Do not represent these as live commerce features.
