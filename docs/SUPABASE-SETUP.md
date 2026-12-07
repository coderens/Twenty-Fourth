# Twenty-Fourth — Supabase setup

## Project
- Supabase project: Twenty-Fourth
- Project ref: `zycnjlehovefexoanpvk`
- Region: Singapore (`ap-southeast-1`)
- Database: PostgreSQL 17

## Environment variables
Copy `.env.example` to `.env` for local development, then set the publishable key from **Supabase Dashboard → Project Settings → API Keys → Publishable key**.

Required:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Vite exposes `VITE_*` values to the browser. Only the publishable key belongs here. Never put a Supabase secret/service-role key, database password, or payment secret in frontend environment variables or commit them to Git.

For Vercel, add the same two variables in the project's Environment Variables settings for Preview and Production, then redeploy.

## Database foundation
The initial database migrations create:
- `products`, `product_variants`, `product_images`
- `profiles`
- `orders`, `order_items`
- `newsletter_subscribers`
- A public `product-images` Storage bucket

Row Level Security is enabled on all storefront tables. Public visitors can only read active products and submit newsletter subscriptions. Customers can read their own profiles and orders. Administrative policies rely on a trusted `app_metadata.role = 'admin'` claim; do not use editable user metadata for authorization.

## Current implementation status
- Supabase project created and healthy.
- Database schema and initial RLS policies deployed.
- Frontend Supabase client module and product catalog service added.
- The existing storefront still displays its preview product data until approved product records and images are entered and the UI is switched to the catalog service.
- Customer login, checkout, payment processing, order creation, newsletter email delivery, and admin UI are not yet implemented.

## Next steps
1. Add the publishable key to local `.env` and Vercel environment variables.
2. Verify the frontend can connect.
3. Configure Auth redirect URLs and email templates.
4. Add approved products, variants, prices, and licensed product images.
5. Build the admin experience and secure order/payment Edge Functions.
