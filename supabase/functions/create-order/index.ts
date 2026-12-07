import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set(["https://twentyfourth.vercel.app","http://localhost:5173","http://127.0.0.1:5173"]);

Deno.serve(async (request) => {
  const origin = request.headers.get("origin") ?? "";
  const headers = {
    "Access-Control-Allow-Origin": allowedOrigins.has(origin) ? origin : "https://twentyfourth.vercel.app",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (request.method === "OPTIONS") return new Response("ok", { headers });
  if (request.method !== "POST") return Response.json({ error: "Method not allowed." }, { status: 405, headers });

  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return Response.json({ error: "Sign in to place an order." }, { status: 401, headers });
    const url = Deno.env.get("SUPABASE_URL"), anon = Deno.env.get("SUPABASE_ANON_KEY"), service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anon || !service) throw new Error("Order service is not configured.");
    const token = authHeader.slice(7);
    const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false, autoRefreshToken: false } });
    const { data: userData, error: authError } = await userClient.auth.getUser(token);
    if (authError || !userData.user) return Response.json({ error: "Your session is invalid. Sign in again." }, { status: 401, headers });
    const body = await request.json();
    const required = ["customer_name","customer_phone","address_line1","city","province","postal_code"];
    if (required.some((key) => typeof body[key] !== "string" || !body[key].trim())) return Response.json({ error: "Complete all required delivery details." }, { status: 400, headers });
    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 20) return Response.json({ error: "Your bag must contain 1 to 20 item lines." }, { status: 400, headers });
    const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await admin.rpc("place_customer_order", {
      p_user_id: userData.user.id, p_items: body.items, p_customer_name: body.customer_name,
      p_customer_phone: body.customer_phone, p_address_line1: body.address_line1,
      p_address_line2: body.address_line2 ?? "", p_city: body.city,
      p_province: body.province, p_postal_code: body.postal_code,
    });
    if (error) throw error;
    return Response.json({ order_id: data }, { status: 201, headers });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to place your order." }, { status: 400, headers });
  }
});
