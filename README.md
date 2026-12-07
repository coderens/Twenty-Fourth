# Twenty-Fourth®

An editorial streetwear storefront for Twenty-Fourth — a Filipino clothing label focused on vintage-inspired clothing, everyday streetwear, and hoodies.

## Brand direction
- Vintage character, modern identity
- Midnight ink, vintage paper, and antique gold palette
- Editorial fashion photography and restrained typography
- CORE 001 and VINTAGE as the initial collection categories

## Stack
- React + Vite
- GSAP + ScrollTrigger
- Lenis smooth scrolling
- Lucide React icons
- Responsive CSS

## Run locally
```bash
npm install
npm run dev
```

Create a production build:
```bash
npm run build
```

## Prototype notes
The current storefront is a brand and collection preview. It includes responsive navigation, collection filtering, product preview dialogs, reduced-motion-aware animation, and a locally persisted shopping-bag shell. A separate Twenty-Fourth Supabase project is now connected at the configuration/service layer, with the initial products, variants, images, profiles, orders, order items, and newsletter schema deployed under Row Level Security. The frontend still uses preview product content until approved product records and images are added and the storefront is switched to the live catalog. Customer login, checkout, payment processing, inventory administration, order management UI, and newsletter email delivery are not yet complete. Product imagery and product details remain placeholders and must be replaced with approved launch assets and information.

## Validation\n\nRun `npm install` followed by `npm run build` before deploying. A production build and desktop/mobile browser review must be completed after each substantial change.\n\n## Image assets
Campaign and product imagery currently uses remote Unsplash image URLs. Replace these with Twenty-Fourth-owned or properly licensed campaign/product photographs before public launch.

© Twenty-Fourth®

## Design and quality workflow
See [the frontend quality playbook](docs/FRONTEND-QUALITY-PLAYBOOK.md) for design research sources, agent-skill guidance, improvement priorities, and launch checks. Project-specific instructions are in [AGENTS.md](AGENTS.md).
