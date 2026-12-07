-- The browser never receives the service-role key. The create-order Edge Function
-- verifies the customer's bearer token, then invokes this RPC using service_role.
create or replace function public.place_customer_order(
 p_user_id uuid,p_items jsonb,p_customer_name text,p_customer_phone text,
 p_address_line1 text,p_address_line2 text,p_city text,p_province text,p_postal_code text
) returns uuid
language plpgsql security definer set search_path=''
as $$
declare v_order_id uuid; v_email text; v_subtotal numeric(12,2):=0; v_item jsonb;
 v_variant_id uuid; v_quantity integer; v_product record; v_line_total numeric(12,2);
begin
 if (auth.jwt()->>'role') is distinct from 'service_role' then raise exception 'Not authorized.'; end if;
 if p_user_id is null then raise exception 'Customer account required.'; end if;
 if coalesce(length(trim(p_customer_name)),0)<2 or coalesce(length(trim(p_customer_phone)),0)<7
 or coalesce(length(trim(p_address_line1)),0)<5 or coalesce(length(trim(p_city)),0)<2
 or coalesce(length(trim(p_province)),0)<2 or coalesce(length(trim(p_postal_code)),0)<3
 then raise exception 'Complete all required delivery details.'; end if;
 if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)<1 or jsonb_array_length(p_items)>20
 then raise exception 'Order must contain 1 to 20 item lines.'; end if;
 select email into v_email from auth.users where id=p_user_id;
 if v_email is null then raise exception 'Account email required.'; end if;
 insert into public.orders(user_id,customer_email,customer_name,customer_phone,shipping_address_line1,shipping_address_line2,shipping_city,shipping_province,shipping_postal_code,shipping_country,status,payment_status,subtotal,shipping_fee,total,currency)
 values(p_user_id,lower(v_email),trim(p_customer_name),trim(p_customer_phone),trim(p_address_line1),nullif(trim(coalesce(p_address_line2,'')),''),trim(p_city),trim(p_province),trim(p_postal_code),'Philippines','pending','unpaid',0,0,0,'PHP') returning id into v_order_id;
 for v_item in select value from jsonb_array_elements(p_items) loop
  v_variant_id:=(v_item->>'variant_id')::uuid; v_quantity:=(v_item->>'quantity')::integer;
  if v_quantity<1 or v_quantity>10 then raise exception 'Quantity must be 1 to 10.'; end if;
  select pv.id,pv.product_id,pv.sku,pv.size,pv.color,pv.stock_quantity,coalesce(pv.price_override,p.price) unit_price,p.name product_name
  into v_product from public.product_variants pv join public.products p on p.id=pv.product_id
  where pv.id=v_variant_id and pv.is_active=true and p.status='active' for update of pv;
  if not found then raise exception 'Selected item unavailable.'; end if;
  if v_product.unit_price is null then raise exception 'Price not published.'; end if;
  if v_product.stock_quantity<v_quantity then raise exception 'Insufficient stock for % (%).',v_product.product_name,v_product.size; end if;
  v_line_total:=v_product.unit_price*v_quantity; v_subtotal:=v_subtotal+v_line_total;
  update public.product_variants set stock_quantity=stock_quantity-v_quantity,updated_at=now() where id=v_variant_id;
  insert into public.order_items(order_id,product_id,product_name,sku,size,color,unit_price,quantity,line_total)
  values(v_order_id,v_product.product_id,v_product.product_name,v_product.sku,v_product.size,v_product.color,v_product.unit_price,v_quantity,v_line_total);
 end loop;
 update public.orders set subtotal=v_subtotal,total=v_subtotal,updated_at=now() where id=v_order_id;
 return v_order_id;
end; $$;
revoke all on function public.place_customer_order(uuid,jsonb,text,text,text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.place_customer_order(uuid,jsonb,text,text,text,text,text,text,text) to service_role;
