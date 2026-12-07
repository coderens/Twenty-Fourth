# Twenty-Fourth Store Operations

## Live routes

- `/` — public storefront and published catalog
- `/account` — customer registration, sign-in, profile, and order history
- `/checkout` — authenticated delivery/order request
- `/admin` — trusted-admin catalog, orders, and newsletter list

## Admin access provisioning

The admin page checks the trusted JWT claim `app_metadata.role === "admin"`. Do not set this in user-editable metadata or allow public signup to assign it.

1. Create your own account through `/account`.
2. Confirm its email if enabled.
3. In Supabase SQL Editor, replace the placeholder email and run:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where lower(email) = lower('YOUR_ADMIN_EMAIL');
```

4. Sign out and sign in again to refresh the JWT.
5. Open `/admin`.

## Catalog

Products created in `/admin` are drafts by default. Add accurate product descriptions, actual PHP prices, sizes, colors, stock quantities, and owned/licensed images before publishing. The current form creates a product, its first variant, and one image. Additional variants and detailed edits can be managed in Supabase until those controls are expanded.

The public catalog reads published products and active variants. It starts empty until real merchandise is added.

## Orders and stock

Checkout requires a signed-in customer. The `create-order` Supabase Edge Function verifies the customer's bearer token and calls a server-only database RPC using the Supabase service role. The RPC is not executable by browser roles. It reads prices from the database, locks variant rows while checking/decrementing stock, and creates pending/unpaid orders atomically.

No online payment is collected. Shipping fee is currently zero and must be confirmed separately. Do not mark an order paid until payment is independently verified. Payment webhooks, refunds, stock restoration on cancellation, shipping/tax rules, and transactional order emails are not implemented.

## Newsletter

Signup stores normalized email addresses in `newsletter_subscribers`; it does not send emails yet. Connect an email provider and implement consent/unsubscribe handling before campaigns.

## Before retail launch

- [ ] Provision the store owner's trusted admin role.
- [ ] Add actual product data, prices, variants, stock, and licensed imagery.
- [ ] Set Supabase Auth site URL and redirect URLs to `https://twentyfourth.vercel.app`.
- [ ] Configure email confirmation and production SMTP.
- [ ] Publish shipping, delivery, returns/refunds, privacy, and terms information.
- [ ] Choose a payment provider and implement signed server-side payment webhooks before accepting online payments.
- [ ] Connect a compliant newsletter provider and unsubscribe flow.
- [ ] Test customer/admin accounts, checkout, stock contention, and authorization.
