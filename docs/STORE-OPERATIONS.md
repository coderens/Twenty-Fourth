# Twenty-Fourth Store Operations

## Live routes

- `/` — public storefront and published catalog
- `/account` — customer registration, sign-in, profile, and order history
- `/checkout` — authenticated delivery/order request
- `/admin` — trusted-admin catalog, orders, and newsletter list

## Admin access provisioning

The admin page checks the trusted JWT claim `app_metadata.role === "admin"`. Do not set this in user-editable metadata or allow public signup to assign it.

1. Create your own account through `/account`.
2. Confirm its email if email confirmation is enabled.
3. In Supabase SQL Editor, replace the placeholder email and run:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where lower(email) = lower('YOUR_ADMIN_EMAIL');
```

4. Sign out and sign in again to refresh the JWT.
5. Open `/admin`.

Only trusted project owners should run this provisioning SQL. Never expose database credentials in browser code.

## Catalog

Products created in `/admin` are drafts by default. Add accurate product descriptions, actual PHP prices, sizes, colors, stock quantities, and owned/licensed images before publishing. The current admin form creates a product, its first variant, and one image. Additional variants and detailed edits can be managed in Supabase until those controls are expanded.

The public catalog starts empty and reads only published products with active variants. No sample products or invented prices are seeded.

## Orders and inventory

Checkout requires a signed-in customer. The database RPC `place_customer_order` reads prices from the database, verifies active products and available stock, locks variant rows while decrementing inventory, and creates pending/unpaid orders with line items in one transaction.

No online payment is collected. Shipping fee is currently zero and must be confirmed separately. Do not mark an order paid until payment is independently verified. Automated payment webhooks, refunds, stock restoration on cancellation, shipping/tax rules, and transactional order emails are not implemented.

## Newsletter

Newsletter signup stores normalized email addresses in `newsletter_subscribers`. It does not send marketing emails yet. Connect an email provider and implement consent and unsubscribe handling before sending campaigns.

## Before public retail launch

- [ ] Provision the store owner's trusted admin role.
- [ ] Add actual products, prices, size/color variants, stock, and licensed imagery.
- [ ] Set Supabase Auth site URL and redirect URLs to `https://twentyfourth.vercel.app`.
- [ ] Configure email confirmation and production SMTP.
- [ ] Publish shipping, delivery, return/refund, privacy, and terms information.
- [ ] Choose a payment provider and implement signed server-side payment webhooks before accepting online payment.
- [ ] Connect a compliant newsletter provider and unsubscribe flow.
- [ ] Test registration, login, profile editing, catalog, order history, stock contention, and admin access using separate customer/admin accounts.
- [ ] Review Supabase security/performance findings and Vercel production logs.
