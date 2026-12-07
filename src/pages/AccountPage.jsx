import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

const panel = { maxWidth: 760, margin: "48px auto", padding: 24, background: "#E8E4DC", color: "#171717", fontFamily: "inherit" };
const field = { display: "grid", gap: 6, marginBottom: 14 };
const input = { width: "100%", padding: "12px 14px", border: "1px solid #aaa", background: "transparent", color: "inherit", font: "inherit" };
const button = { padding: "12px 18px", border: 0, background: "#171717", color: "#E8E4DC", cursor: "pointer", letterSpacing: ".08em" };

export default function AccountPage() {
  const [session, setSession] = useState(null);
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [profile, setProfile] = useState({ full_name: "", phone: "" });
  const [orders, setOrders] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user?.id) return;
    let alive = true;
    Promise.all([
      supabase.from("profiles").select("full_name,phone").eq("id", session.user.id).maybeSingle(),
      supabase.from("orders").select("id,status,payment_status,total,currency,created_at,order_items(product_name,size,color,quantity,unit_price,line_total)").eq("user_id", session.user.id).order("created_at", { ascending: false })
    ]).then(([p, o]) => {
      if (!alive) return;
      if (p.error) setMessage(p.error.message);
      else if (p.data) setProfile({ full_name: p.data.full_name || "", phone: p.data.phone || "" });
      if (o.error) setMessage(o.error.message);
      else setOrders(o.data || []);
    });
    return () => { alive = false; };
  }, [session?.user?.id]);

  async function authenticate(event) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: fullName.trim() } } });
        if (error) throw error;
        if (data.session) setSession(data.session);
        setMessage("Account created. If email confirmation is enabled, check your inbox to verify your address.");
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        setSession(data.session); setMessage("Signed in successfully.");
      }
    } catch (error) { setMessage(error.message || "Unable to authenticate."); }
    finally { setBusy(false); }
  }

  async function saveProfile(event) {
    event.preventDefault(); setBusy(true); setMessage("");
    const { error } = await supabase.from("profiles").upsert({ id: session.user.id, full_name: profile.full_name.trim(), phone: profile.phone.trim(), updated_at: new Date().toISOString() });
    setMessage(error ? error.message : "Profile updated.");
    setBusy(false);
  }

  if (!isSupabaseConfigured) return <main style={panel}><h1>ACCOUNT</h1><p>Account services are not configured. Please try again later.</p><a href="/">Return to Twenty-Fourth</a></main>;

  return <main style={panel}>
    <a href="/" style={{ color: "inherit" }}>← TWENTY-FOURTH</a>
    <p style={{ letterSpacing: ".15em", color: "#8B754A" }}>THE 24 ACCOUNT</p>
    <h1 style={{ fontSize: "clamp(34px,6vw,64px)", letterSpacing: "-.06em" }}>{session ? "YOUR ACCOUNT." : "WELCOME BACK."}</h1>
    <p style={{ lineHeight: 1.6 }}>Manage your details and keep track of your Twenty-Fourth orders.</p>
    {message && <p role="status" style={{ padding: 12, border: "1px solid #B49A62" }}>{message}</p>}
    {!session ? <form onSubmit={authenticate} style={{ maxWidth: 460 }}>
      {mode === "signup" && <label style={field}>Full name<input style={input} value={fullName} onChange={e=>setFullName(e.target.value)} required minLength={2}/></label>}
      <label style={field}>Email<input style={input} type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
      <label style={field}>Password<input style={input} type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={e=>setPassword(e.target.value)} required minLength={8}/></label>
      <button style={button} disabled={busy}>{busy ? "PLEASE WAIT…" : mode === "signup" ? "CREATE ACCOUNT" : "SIGN IN"}</button>
      <p>{mode === "signup" ? "Already registered?" : "New to Twenty-Fourth?"} <button type="button" onClick={()=>setMode(mode === "signup" ? "signin" : "signup")} style={{ border: 0, background: "none", textDecoration: "underline", cursor: "pointer" }}>{mode === "signup" ? "Sign in" : "Create an account"}</button></p>
    </form> : <>
      <section style={{ borderTop: "1px solid #aaa", paddingTop: 24, marginTop: 28 }}>
        <h2>PROFILE</h2><form onSubmit={saveProfile}>
          <label style={field}>Full name<input style={input} value={profile.full_name} onChange={e=>setProfile({...profile,full_name:e.target.value})} required/></label>
          <label style={field}>Phone<input style={input} type="tel" value={profile.phone} onChange={e=>setProfile({...profile,phone:e.target.value})}/></label>
          <p>{session.user.email}</p><button style={button} disabled={busy}>SAVE DETAILS</button>
        </form>
      </section>
      <section style={{ borderTop: "1px solid #aaa", paddingTop: 24, marginTop: 28 }}>
        <h2>ORDER HISTORY</h2>
        {orders.length === 0 ? <p>No orders yet.</p> : orders.map(order=><article key={order.id} style={{ padding: 16, border: "1px solid #aaa", marginBottom: 12 }}>
          <strong>ORDER {order.id.slice(0,8).toUpperCase()}</strong><p>{new Date(order.created_at).toLocaleString("en-PH")} · {order.status} · Payment: {order.payment_status}</p>
          {(order.order_items||[]).map((item,i)=><p key={i}>{item.quantity} × {item.product_name} {item.size ? "— "+item.size : ""}</p>)}
          <strong>{new Intl.NumberFormat("en-PH",{style:"currency",currency:order.currency||"PHP"}).format(order.total)}</strong>
        </article>)}
      </section>
      <button style={{ ...button, marginTop: 24 }} onClick={()=>supabase.auth.signOut()}>SIGN OUT</button>
    </>}
  </main>;
}
