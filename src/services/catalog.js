import { supabase } from "../lib/supabase";

/**
 * Returns published products with active variants and their public images.
 * Product records remain unpublished until an admin explicitly sets status="active".
 */
export async function getActiveProducts() {
  if (!supabase) {
    throw new Error("Supabase is not configured. Add the VITE_SUPABASE variables to your .env file.");
  }

  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      slug,
      name,
      description,
      collection,
      currency,
      price,
      product_variants (
        id,
        sku,
        size,
        color,
        price_override,
        stock_quantity,
        is_active
      ),
      product_images (
        id,
        storage_path,
        alt_text,
        sort_order
      )
    `)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map((product) => ({
    ...product,
    product_variants: (product.product_variants ?? []).filter((variant) => variant.is_active !== false),
    product_images: (product.product_images ?? [])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((image) => ({
        ...image,
        public_url: supabase.storage.from("product-images").getPublicUrl(image.storage_path).data.publicUrl,
      })),
  }));
}
