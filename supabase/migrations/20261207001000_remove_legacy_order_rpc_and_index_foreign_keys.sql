drop function if exists public.place_customer_order(jsonb,text,text,text,text,text,text,text);
create index if not exists order_items_product_id_idx on public.order_items(product_id);
create index if not exists product_images_variant_id_idx on public.product_images(variant_id);
