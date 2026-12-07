import { useEffect, useMemo, useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

const wrap={maxWidth:900,margin:"40px auto",padding:24,background:"#E8E4DC",color:"#171717",minHeight:"100vh"};
const field={display:"grid",gap:6,marginBottom:14};
const input={width:"100%",padding:12,border:"1px solid #aaa",background:"transparent",color:"inherit",font:"inherit"};
const button={padding:"13px 18px",background:"#171717",color:"#E8E4DC",border:0,cursor:"pointer"};
const money=n=>new Intl.NumberFormat("en-PH",{style:"currency",currency:"PHP"}).format(n||0);

export default function CheckoutPage(){
 const [session,setSession]=useState(null),[bag,setBag]=useState([]),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const [form,setForm]=useState({name:"",phone:"",line1:"",line2:"",city:"",province:"",postal:""});
 useEffect(()=>{if(!supabase)return;supabase.auth.getSession().then(({data})=>setSession(data.session));const {data:l}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>l.subscription.unsubscribe();},[]);
 useEffect(()=>{try{const value=JSON.parse(localStorage.getItem("twenty-fourth-bag")||"[]");setBag(Array.isArray(value)?value:[]);}catch{setBag([]);}},[]);
 const total=useMemo(()=>bag.reduce((sum,item)=>sum+(Number(item.price)||0)*item.quantity,0),[bag]);
 async function placeOrder(e){
  e.preventDefault();setBusy(true);setMessage("");
  try{
   if(!session){setMessage("Please sign in before placing an order.");return;}
   if(!bag.length){setMessage("Your bag is empty.");return;}
   if(bag.some(item=>!item.variant_id)){setMessage("One or more items are missing a selected size. Return to the store and select a size again.");return;}
   const {data,error}=await supabase.functions.invoke("create-order",{
    body:{
     items:bag.map(item=>({variant_id:item.variant_id,quantity:item.quantity})),
     customer_name:form.name,customer_phone:form.phone,address_line1:form.line1,
     address_line2:form.line2,city:form.city,province:form.province,postal_code:form.postal
    }
   });
   if(error)throw error;
   localStorage.removeItem("twenty-fourth-bag");setBag([]);
   setMessage("Order request received. Reference: "+String(data.order_id).slice(0,8).toUpperCase()+". Payment is not collected online yet; the store will need to confirm payment arrangements.");
  }catch(err){setMessage(err.message||"Unable to place order.");}
  finally{setBusy(false);}
 }
 return <main style={wrap}><a href="/">← CONTINUE SHOPPING</a><p style={{letterSpacing:".15em",color:"#8B754A"}}>THE 24 CHECKOUT</p><h1 style={{fontSize:"clamp(36px,7vw,68px)",letterSpacing:"-.06em"}}>DELIVERY DETAILS.</h1>
 {!isSupabaseConfigured?<p>Store services are not configured.</p>:!session?<p>Please <a href="/account" style={{textDecoration:"underline"}}>sign in to your account</a> before checkout. Orders are linked to customer accounts.</p>:<>
 <section style={{borderTop:"1px solid #aaa",padding:"20px 0"}}><h2>YOUR ITEMS</h2>{bag.map((item,i)=><p key={i}>{item.quantity} × {item.name} · {item.size} · {money(item.price)}</p>)}<strong>SUBTOTAL: {money(total)}</strong><p>Shipping fee will be confirmed separately. No online payment is collected in this checkout flow.</p></section>
 <form onSubmit={placeOrder} style={{maxWidth:620}}><h2>SHIPPING ADDRESS</h2>
 {[["name","Full name"],["phone","Mobile number"],["line1","Address line 1"],["line2","Address line 2 (optional)"],["city","City / Municipality"],["province","Province"],["postal","Postal code"]].map(([key,label])=><label key={key} style={field}>{label}<input style={input} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} required={key!=="line2"}/></label>)}
 <button style={button} disabled={busy||!bag.length}>{busy?"SUBMITTING…":"PLACE ORDER REQUEST"}</button></form>
 </>}
 {message&&<p role="status" style={{marginTop:20,padding:14,border:"1px solid #B49A62"}}>{message}</p>}
 </main>;
}
