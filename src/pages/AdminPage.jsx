import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

const page = { maxWidth: 1120, margin: "36px auto", padding: 24, color: "#171717", background: "#E8E4DC", minHeight: "100vh" };
const input = { width: "100%", padding: 11, border: "1px solid #aaa", background: "transparent", color: "inherit", font: "inherit" };
const btn = { padding: "11px 16px", border: 0, background: "#171717", color: "#E8E4DC", cursor: "pointer" };
const field = { display: "grid", gap: 5, marginBottom: 12 };

export default function AdminPage() {
 const [session,setSession]=useState(null), [products,setProducts]=useState([]), [orders,setOrders]=useState([]), [subs,setSubs]=useState([]);
 const [form,setForm]=useState({name:"",slug:"",description:"",collection:"CORE",price:"",sku:"",size:"M",color:"Vintage Cream",stock:"0"});
 const [image,setImage]=useState(null), [busy,setBusy]=useState(false), [message,setMessage]=useState("");
 const admin = session?.user?.app_metadata?.role === "admin";

 useEffect(()=>{ if(!supabase)return; supabase.auth.getSession().then(({data})=>setSession(data.session)); const {data:l}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s)); return ()=>l.subscription.unsubscribe(); },[]);
 async function load(){
  setBusy(true); setMessage("");
  const [p,o,n]=await Promise.all([
   supabase.from("products").select("id,name,slug,collection,status,price,currency,product_variants(id,sku,size,color,stock_quantity,is_active),product_images(id,storage_path,alt_text)").order("created_at",{ascending:false}),
   supabase.from("orders").select("id,customer_name,customer_email,status,payment_status,total,currency,created_at,order_items(product_name,size,quantity,line_total)").order("created_at",{ascending:false}).limit(100),
   supabase.from("newsletter_subscribers").select("id,email,status,subscribed_at").order("subscribed_at",{ascending:false}).limit(200)
  ]);
  const err=p.error||o.error||n.error;
  if(err)setMessage(err.message); else {setProducts(p.data||[]);setOrders(o.data||[]);setSubs(n.data||[]);}
  setBusy(false);
 }
 useEffect(()=>{if(admin)load();},[admin]);
 async function createProduct(e){
  e.preventDefault();setBusy(true);setMessage("");
  try{
   const slug=form.slug.trim()||form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
   const {data:p,error}=await supabase.from("products").insert({name:form.name.trim(),slug,description:form.description.trim(),collection:form.collection,status:"draft",price:form.price===""?null:Number(form.price),currency:"PHP"}).select("id").single();
   if(error)throw error;
   const sku=form.sku.trim()||("24TH-"+slug.toUpperCase().replace(/-/g,"").slice(0,12)+"-"+form.size.toUpperCase());
   const {error:variantError}=await supabase.from("product_variants").insert({product_id:p.id,sku,size:form.size.trim(),color:form.color.trim(),stock_quantity:Math.max(0,Number(form.stock)||0),is_active:true});
   if(variantError)throw variantError;
   if(image){
    const ext=image.name.split(".").pop().toLowerCase(), path=p.id+"/"+crypto.randomUUID()+"."+ext;
    const {error:uploadError}=await supabase.storage.from("product-images").upload(path,image,{contentType:image.type,upsert:false});
    if(uploadError)throw uploadError;
    const {error:imageError}=await supabase.from("product_images").insert({product_id:p.id,storage_path:path,alt_text:form.name.trim(),sort_order:0});
    if(imageError)throw imageError;
   }
   setMessage("Product saved as draft. Review it, add all size variants and images, then publish when ready.");
   setForm({name:"",slug:"",description:"",collection:"CORE",price:"",sku:"",size:"M",color:"Vintage Cream",stock:"0"});setImage(null);await load();
  }catch(err){setMessage(err.message||"Could not save product.");}finally{setBusy(false);}
 }
 async function publish(product){
  const isCurrentlyActive = product.status === "active";
  if (!isCurrentlyActive) {
   const activeVariants = (product.product_variants || []).filter(variant => variant.is_active !== false);
   const hasValidPrice = product.price != null && Number.isFinite(Number(product.price)) && Number(product.price) > 0;
   const hasProductImage = (product.product_images || []).length > 0;

   if (!hasValidPrice) {
    setMessage("This product needs a valid price before it can be published.");
    return;
   }
   if (activeVariants.length === 0) {
    setMessage("Add at least one active size and color variant before publishing.");
    return;
   }
   if (!hasProductImage) {
    setMessage("Add at least one product image before publishing.");
    return;
   }
  }

  setBusy(true);
  try {
   const {error}=await supabase.from("products").update({status:isCurrentlyActive?"draft":"active",updated_at:new Date().toISOString()}).eq("id",product.id);
   if (error) throw error;
   await load();
   setMessage("Product status updated.");
  } catch (error) {
   setMessage(error.message || "Unable to update product status.");
  } finally {
   setBusy(false);
  }
 }
 async function updateOrder(id,status){
  const {error}=await supabase.from("orders").update({status,updated_at:new Date().toISOString()}).eq("id",id);
  setMessage(error?error.message:"Order status updated.");await load();
 }
 if(!isSupabaseConfigured)return <main style={page}>Supabase is not configured.</main>;
 if(!session)return <main style={page}><a href="/">← STORE</a><h1>ADMIN SIGN IN</h1><p>Sign in using an account that has the trusted admin role.</p><AdminLogin onSession={setSession} setMessage={setMessage}/>{message&&<p>{message}</p>}</main>;
 if(!admin)return <main style={page}><a href="/">← STORE</a><h1>ACCESS DENIED</h1><p>This account does not have the trusted admin role.</p><button style={btn} onClick={()=>supabase.auth.signOut()}>SIGN OUT</button></main>;
 return <main style={page}>
  <a href="/">← TWENTY-FOURTH STORE</a><header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap"}}><div><p style={{color:"#8B754A",letterSpacing:".14em"}}>THE 24 BACK OFFICE</p><h1 style={{fontSize:"clamp(34px,6vw,64px)",letterSpacing:"-.06em"}}>STORE ADMIN.</h1></div><button style={btn} onClick={()=>supabase.auth.signOut()}>SIGN OUT</button></header>
  {message&&<p role="status" style={{padding:12,border:"1px solid #B49A62"}}>{message}</p>}
  <section style={{padding:"24px 0",borderTop:"1px solid #aaa"}}><h2>ADD PRODUCT</h2><p>New products are saved as drafts and are not visible publicly until published.</p>
   <form onSubmit={createProduct} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:12}}>
    <label style={field}>Product name<input style={input} required minLength={2} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
    <label style={field}>Slug (optional)<input style={input} value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})}/></label>
    <label style={field}>Collection<select style={input} value={form.collection} onChange={e=>setForm({...form,collection:e.target.value})}><option>CORE</option><option>VINTAGE</option><option>MODERN</option><option>SPORT</option></select></label>
    <label style={field}>Price (PHP)<input style={input} type="number" min="0" step=".01" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label>
    <label style={field}>SKU<input style={input} value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})}/></label>
    <label style={field}>Size<input style={input} value={form.size} onChange={e=>setForm({...form,size:e.target.value})} required/></label>
    <label style={field}>Color<input style={input} value={form.color} onChange={e=>setForm({...form,color:e.target.value})} required/></label>
    <label style={field}>Initial stock<input style={input} type="number" min="0" step="1" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/></label>
    <label style={{...field,gridColumn:"1/-1"}}>Description<textarea style={{...input,minHeight:90}} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
    <label style={field}>Product image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setImage(e.target.files?.[0]||null)}/></label>
    <div style={{alignSelf:"end"}}><button style={btn} disabled={busy}>SAVE AS DRAFT</button></div>
   </form>
  </section>
  <section style={{padding:"24px 0",borderTop:"1px solid #aaa"}}><h2>PRODUCT CATALOG ({products.length})</h2>{products.map(p=><article key={p.id} style={{padding:14,borderBottom:"1px solid #aaa",display:"flex",justifyContent:"space-between",gap:16,flexWrap:"wrap"}}><div><strong>{p.name}</strong><p>{p.collection} · {p.status} · {p.price==null?"Price not set":"₱"+p.price} · {(p.product_variants||[]).length} variant(s)</p>{(p.product_variants||[]).map(v=><small key={v.id} style={{display:"block"}}>{v.sku} · {v.size} · {v.color} · stock {v.stock_quantity}</small>)}</div><button style={btn} onClick={()=>publish(p)} disabled={busy}>{p.status==="active"?"UNPUBLISH":"PUBLISH"}</button></article>)}</section>
  <section style={{padding:"24px 0",borderTop:"1px solid #aaa"}}><h2>ORDERS ({orders.length})</h2>{orders.length===0?<p>No customer orders yet.</p>:orders.map(o=><article key={o.id} style={{padding:14,borderBottom:"1px solid #aaa"}}><strong>{o.customer_name} · {o.customer_email}</strong><p>{o.id} · {new Date(o.created_at).toLocaleString("en-PH")} · {o.payment_status} · ₱{o.total}</p>{(o.order_items||[]).map((it,i)=><small key={i} style={{display:"block"}}>{it.quantity} × {it.product_name} {it.size||""}</small>)}<label>Order status <select style={{...input,maxWidth:220,marginTop:8}} value={o.status} onChange={e=>updateOrder(o.id,e.target.value)}>{["pending","confirmed","processing","shipped","delivered","cancelled"].map(s=><option key={s}>{s}</option>)}</select></label></article>)}</section>
  <section style={{padding:"24px 0",borderTop:"1px solid #aaa"}}><h2>NEWSLETTER ({subs.length})</h2>{subs.map(s=><p key={s.id}>{s.email} · {s.status} · {new Date(s.subscribed_at).toLocaleDateString("en-PH")}</p>)}</section>
  <p><button style={btn} onClick={load} disabled={busy}>{busy?"REFRESHING…":"REFRESH DATA"}</button></p>
 </main>;
}

function AdminLogin({onSession,setMessage}){
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[busy,setBusy]=useState(false);
 async function submit(e){e.preventDefault();setBusy(true);const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error)setMessage(error.message);else onSession(data.session);setBusy(false);}
 return <form onSubmit={submit} style={{maxWidth:420}}><label style={field}>Email<input style={input} type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label style={field}>Password<input style={input} type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button style={btn} disabled={busy}>SIGN IN</button></form>;
}
