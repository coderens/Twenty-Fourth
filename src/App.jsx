import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, X, Plus, Minus } from "lucide-react";
import Lenis from "lenis";
import { getActiveProducts } from "./services/catalog";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import AccountPage from "./pages/AccountPage";
import AdminPage from "./pages/AdminPage";
import CheckoutPage from "./pages/CheckoutPage";
import ProductDetailDialog from "./components/ProductDetailDialog";
import NoirCampaignExperience from "./components/NoirCampaignExperience";
import "./drop-theory.css";
import "./noir-campaign.css";


const money = (amount) => amount == null ? "PRICE TBA" : new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 }).format(amount);

const productPriceLabel = (product) => {
  if (product.priceMin == null) return "PRICE TBA";
  if (product.priceMin === product.priceMax) return money(product.priceMin);
  return `${money(product.priceMin)} – ${money(product.priceMax)}`;
};

function Storefront() {
  const [bag, setBag] = useState(() => {
    try {
      const saved = window.localStorage.getItem("twenty-fourth-bag");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.filter((item) => item && item.id && Number.isInteger(item.quantity) && item.quantity > 0) : [];
    } catch {
      return [];
    }
  });
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const dialogRef = useRef(null);
  const noticeTimerRef = useRef(null);

  const collectionFilters = useMemo(
    () => ["ALL", ...Array.from(new Set(catalogProducts.map((product) => product.category))).sort((a, b) => a.localeCompare(b))],
    [catalogProducts]
  );
  const visibleProducts = useMemo(
    () => activeFilter === "ALL" ? catalogProducts : catalogProducts.filter((product) => product.category === activeFilter),
    [activeFilter, catalogProducts]
  );
  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const bagTotal = bag.some((item) => item.price == null) ? null : bag.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useEffect(() => {
    try {
      window.localStorage.setItem("twenty-fourth-bag", JSON.stringify(bag));
    } catch {
      // Shopping bag remains available for this session if storage is unavailable.
    }
  }, [bag]);

  useEffect(() => () => window.clearTimeout(noticeTimerRef.current), []);

  useEffect(() => {
    let active = true;
    getActiveProducts()
      .then((rows) => {
        if (!active) return;
        setCatalogProducts(rows.map((product) => {
          const images = product.product_images || [];
          const variants = product.product_variants || [];
          const collection = String(product.collection || "CORE").trim().toUpperCase();
          const category = collection === "CORE" ? "CORE 001" : collection.replace(/[_-]+/g, " ");
          const variantPrices = variants
            .map((variant) => variant.price_override == null ? product.price : Number(variant.price_override))
            .filter((price) => price != null && Number.isFinite(Number(price)) && Number(price) >= 0)
            .map(Number);
          const basePrice = product.price == null ? null : Number(product.price);
          const prices = variantPrices.length
            ? variantPrices
            : basePrice != null && Number.isFinite(basePrice) && basePrice >= 0 ? [basePrice] : [];
          const colors = [...new Set(variants.map((variant) => String(variant.color || "").trim()).filter(Boolean))];
          const availableSizes = variants.filter((variant) => Number(variant.stock_quantity || 0) > 0).length;

          return {
            id: product.id,
            name: product.name,
            category,
            price: basePrice,
            priceMin: prices.length ? Math.min(...prices) : null,
            priceMax: prices.length ? Math.max(...prices) : null,
            color: colors[0] || "See available variants",
            colorLabel: colors.length > 2 ? `${colors.slice(0, 2).join(" · ")} +${colors.length - 2}` : colors.join(" · ") || "Color details coming soon",
            tag: collection,
            image: images[0]?.public_url || "",
            images: images.map((entry) => ({
              ...entry,
              alt_text: entry.alt_text || product.name
            })),
            variants,
            availableSizes,
            soldOut: variants.length > 0 && availableSizes === 0,
            description: product.description || ""
          };
        }));
        setCatalogError("");
      })
      .catch(() => { if (active) setCatalogError("Please try again in a moment. If the issue continues, check back soon."); })
      .finally(() => { if (active) setCatalogLoading(false); });
    return () => { active = false; };
  }, [catalogAttempt]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return undefined;

    const lenis = new Lenis({ duration: 0.9, smoothWheel: true, wheelMultiplier: 0.9 });
    let frame = 0;
    const raf = (time) => {
      lenis.raf(time);
      frame = window.requestAnimationFrame(raf);
    };
    frame = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (!selectedProduct) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const firstControl = dialogRef.current?.querySelector(
      'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    firstControl?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedProduct(null);
        return;
      }

      if (event.key !== "Tab") return;
      const controls = dialogRef.current?.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!controls?.length) return;

      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [selectedProduct]);

  const showNotice = (message, duration = 2400) => {
    window.clearTimeout(noticeTimerRef.current);
    setNotice(message);
    noticeTimerRef.current = window.setTimeout(() => setNotice(""), duration);
  };


  const updateQuantity = (id, delta) => {
    const item = bag.find((entry) => entry.id === id);
    if (!item) return;

    if (
      delta > 0 &&
      item.stock_quantity != null &&
      item.quantity + delta > Number(item.stock_quantity)
    ) {
      showNotice("That is the available quantity for this size.");
      return;
    }

    setBag((current) => current
      .map((entry) => entry.id === id ? { ...entry, quantity: entry.quantity + delta } : entry)
      .filter((entry) => entry.quantity > 0));
  };

  const addToBag = (product, variant) => {
    const price = variant.price_override == null ? product.price : Number(variant.price_override);
    const stockQuantity = Number(variant.stock_quantity ?? 0);
    const id = `${product.id}:${variant.id}`;
    const existing = bag.find((item) => item.id === id);

    if (price == null || !Number.isFinite(price)) {
      showNotice("Pricing is not available for this piece yet.");
      return;
    }
    if (stockQuantity < 1) {
      showNotice("This size is currently unavailable.");
      return;
    }
    if (existing && existing.quantity >= stockQuantity) {
      showNotice("That is the available quantity for this size.");
      return;
    }

    setBag((current) => {
      const found = current.find((item) => item.id === id);
      if (found) {
        return current.map((item) => item.id === id
          ? { ...item, quantity: Math.min(item.quantity + 1, stockQuantity) }
          : item);
      }
      return [...current, {
        id,
        product_id: product.id,
        variant_id: variant.id,
        name: product.name,
        size: variant.size,
        color: variant.color,
        price,
        image: product.image,
        stock_quantity: stockQuantity,
        quantity: 1
      }];
    });

    setSelectedProduct(null);
    showNotice("Added to your bag.");
  };

  const subscribe = async (event) => {
    event.preventDefault();
    if (!isSupabaseConfigured) {
      showNotice("Newsletter service is temporarily unavailable.", 3000);
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const { error } = await supabase
        .from("newsletter_subscribers")
        .insert({ email: normalizedEmail });
      if (error && error.code !== "23505") throw error;
      setEmail("");
      showNotice(error?.code === "23505" ? "This email is already on the dispatch list." : "You're on the Twenty-Fourth dispatch list.", 3200);
    } catch (error) {
      showNotice(error.message || "Unable to subscribe right now.", 3200);
    }
  };


  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">SKIP TO CONTENT</a>
      <main id="main-content">
        <NoirCampaignExperience
          products={catalogProducts}
          visibleProducts={visibleProducts}
          filters={collectionFilters}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          onProductOpen={setSelectedProduct}
          onBagOpen={() => setSelectedProduct({ type: "bag" })}
          bagCount={bagCount}
          catalogLoading={catalogLoading}
          catalogError={catalogError}
          onRetry={() => { setCatalogLoading(true); setCatalogError(""); setCatalogAttempt((attempt) => attempt + 1); }}
          email={email}
          setEmail={setEmail}
          onSubscribe={subscribe}
        />
      </main>

      {selectedProduct && <div className="modal-backdrop" onClick={() => setSelectedProduct(null)}>
        <div ref={dialogRef} className={selectedProduct.type === "bag" ? "modal bag-modal" : "modal product-modal premium-product-modal"} role="dialog" aria-modal="true" aria-labelledby="dialog-title" onClick={(e) => e.stopPropagation()}>
          <button className="modal-close" onClick={() => setSelectedProduct(null)} aria-label="Close"><X/></button>
          {selectedProduct.type === "bag" ? <><p className="eyebrow">YOUR SELECTION</p><h2 id="dialog-title">SHOPPING BAG <span>({bagCount})</span></h2>{bag.length === 0 ? <div className="empty-bag"><p>Your bag is taking it easy.</p><button className="button button-dark" onClick={() => setSelectedProduct(null)}>EXPLORE THE COLLECTION <ArrowRight size={15}/></button></div> : <><div className="bag-items">{bag.map((item) => <div className="bag-item" key={item.id}><img className="bag-thumb" src={item.image} alt="" width="90" height="115" loading="lazy" decoding="async" /><div className="bag-item-info"><h3>{item.name}</h3><p>{item.color} · {item.size}</p><strong>{money(item.price)}</strong><div className="quantity-control"><button onClick={() => updateQuantity(item.id, -1)} aria-label="Decrease quantity"><Minus size={13}/></button><span>{item.quantity}</span><button onClick={() => updateQuantity(item.id, 1)} disabled={item.stock_quantity != null && item.quantity >= Number(item.stock_quantity)} aria-label="Increase quantity"><Plus size={13}/></button></div></div></div>)}</div><div className="bag-total"><span>SUBTOTAL</span><strong>{money(bagTotal)}</strong></div><p className="checkout-note">You can submit an order request after signing in. Shipping and payment arrangements are confirmed separately.</p><a className="button button-dark full-button" href="/checkout">CONTINUE TO CHECKOUT <ArrowUpRight size={15}/></a></>}</> : <ProductDetailDialog key={selectedProduct.id} product={selectedProduct} onClose={() => setSelectedProduct(null)} onAddToBag={addToBag} />}
        </div>
      </div>}

      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  );
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (path === "/account") return <AccountPage />;
  if (path === "/admin") return <AdminPage />;
  if (path === "/checkout") return <CheckoutPage />;
  return <Storefront />;
}
