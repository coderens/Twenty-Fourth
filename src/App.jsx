import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Menu, X, ShoppingBag, Plus, Minus, MoveUpRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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

gsap.registerPlugin(ScrollTrigger);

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
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const heroRef = useRef(null);
  const dialogRef = useRef(null);
  const menuRef = useRef(null);
  const previousFocusRef = useRef(null);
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
    let lenis;
    let frame;
    if (!reducedMotion) {
      lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 0.9 });
      const raf = (time) => { lenis.raf(time); frame = requestAnimationFrame(raf); };
      frame = requestAnimationFrame(raf);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.lagSmoothing(0);
    }

    const context = gsap.context(() => {
      if (reducedMotion) {
        gsap.set("[data-reveal], .hero-kicker, .hero-title, .hero-copy, .hero-actions, .hero-photo", { clearProps: "all" });
        return;
      }
      gsap.from(".hero-kicker, .hero-title, .hero-copy, .hero-actions", {
        y: 28, opacity: 0, duration: 0.85, stagger: 0.1, ease: "power3.out", delay: 0.1
      });
      gsap.from(".hero-photo", { scale: 1.045, opacity: 0, duration: 1.25, ease: "power3.out", delay: 0.08 });
      gsap.utils.toArray("[data-reveal]").forEach((element) => {
        gsap.from(element, {
          y: 28, opacity: 0, duration: 0.75, ease: "power2.out",
          scrollTrigger: { trigger: element, start: "top 90%", once: true }
        });
      });
      gsap.to(".hero-photo", {
        yPercent: 8, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
      });
    }, heroRef);

    return () => {
      context.revert();
      if (frame) cancelAnimationFrame(frame);
      lenis?.destroy();
    };
  }, []);

  useEffect(() => {
    const overlayOpen = Boolean(selectedProduct || menuOpen);
    const previousOverflow = document.body.style.overflow;

    if (overlayOpen) {
      previousFocusRef.current = document.activeElement;
      document.body.style.overflow = "hidden";
      const activeLayer = selectedProduct ? dialogRef.current : menuRef.current;
      const firstControl = activeLayer?.querySelector(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      firstControl?.focus();
    }

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedProduct(null);
        setMenuOpen(false);
        return;
      }

      if (event.key !== "Tab" || !overlayOpen) return;

      const activeLayer = selectedProduct ? dialogRef.current : menuRef.current;
      const controls = activeLayer?.querySelectorAll(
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
      if (overlayOpen && previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus();
      }
    };
  }, [selectedProduct, menuOpen]);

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

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="site-shell" ref={heroRef}>
      <a className="skip-link" href="#main-content">SKIP TO CONTENT</a>
      <div className="announcement"><span>TWENTY—FOURTH® / STREETWEAR CAMPAIGN</span><span className="announcement-right">VINTAGE CHARACTER. MODERN IDENTITY.</span></div>
      <header className="header">
        <a className="wordmark" href="#campaign" aria-label="Twenty-Fourth home">TWENTY<span>—</span>FOURTH<sup>®</sup></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#shop">SHOP</a><a href="#drops">CAMPAIGN</a><a href="#identity">IDENTITY</a><a href="#journal">JOURNAL</a>
        </nav>
        <div className="header-actions">
          <a className="bag-trigger" href="/account" aria-label="Customer account">ACCOUNT</a><button className="bag-trigger" onClick={() => setSelectedProduct({ type: "bag" })} aria-label={`Open shopping bag, ${bagCount} items`} aria-haspopup="dialog">BAG <span>({bagCount})</span></button>
          <button className="menu-trigger" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen} aria-controls="mobile-menu"><Menu size={21}/></button>
        </div>
      </header>

      <main id="main-content">
        <NoirCampaignExperience
          products={catalogProducts}
          visibleProducts={visibleProducts}
          filters={collectionFilters}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          onProductOpen={setSelectedProduct}
          onBagOpen={() => setSelectedProduct({ type: "bag" })}
          catalogLoading={catalogLoading}
          catalogError={catalogError}
          onRetry={() => { setCatalogLoading(true); setCatalogError(""); setCatalogAttempt((attempt) => attempt + 1); }}
          email={email}
          setEmail={setEmail}
          onSubscribe={subscribe}
        />
        <div className="dt-legacy-home" aria-hidden="true">
        <section className="hero" id="home">
          <div className="hero-copy-wrap">
            <div className="hero-copy">
              <p className="eyebrow hero-kicker"><span className="eyebrow-line"/> INDEPENDENT STREETWEAR · MANILA, PH</p>
              <h1 className="hero-title">VINTAGE<br/><em>CHARACTER.</em><br/>MODERN IDENTITY.</h1>
              <p className="hero-copy-text">Vintage character. Modern proportions.<br/>Everyday versatility, designed with intention.</p>
              <div className="hero-actions"><a className="button button-dark" href="#shop">EXPLORE THE DROP <ArrowUpRight size={15}/></a><a className="text-link" href="#story">GET TO KNOW US <ArrowDown size={14}/></a></div>
            </div>
            <div className="hero-index"><span>01 / 04</span><span>CORE & VINTAGE — FIRST RELEASE</span></div>
          </div>
          <div className="hero-image-wrap">
            <div className="hero-photo" role="img" aria-label="Editorial streetwear campaign photograph"/>
            <div className="hero-stamp"><span>TWENTY</span><strong>24</strong><span>FOURTH®</span></div>
            <div className="image-caption"><span>FIG. 001</span><span>THE EVERYDAY ARCHIVE</span></div>
          </div>
          <div className="hero-side-note">ONE NAME. ONE PRIDE. ONE LEGACY.</div>
        </section>

        <div className="ticker" aria-label="Brand statement"><div className="ticker-track">{Array.from({ length: 4 }).map((_, i) => <span key={i}>BUILT FOR THE EVERYDAY <b>✳</b> WORN YOUR WAY <b>✳</b> TWENTY-FOURTH® <b>✳</b></span>)}</div></div>

        <section className="intro-section section-pad" id="story">
          <div className="section-label" data-reveal><span>THE POINT OF VIEW</span><span>001 — 024</span></div>
          <div className="intro-grid">
            <p className="intro-small" data-reveal>NOT JUST ANOTHER<br/>THING TO WEAR.</p>
            <h2 data-reveal>Vintage character.<br/><em>Modern identity.</em></h2>
            <div className="intro-description" data-reveal><p>Twenty-Fourth brings the lasting character of vintage clothing into contemporary streetwear. Washed finishes, considered typography, relaxed shapes, and understated details are reinterpreted for modern everyday wear.</p><a className="underlined-link" href="#journal">MORE ABOUT THE BRAND <ArrowUpRight size={14}/></a></div>
          </div>
        </section>

        <section className="shop-section section-pad" id="shop">
          <div className="section-heading" data-reveal><div><p className="eyebrow">THE FIRST RELEASE</p><h2>THE FIRST <em>DROP.</em></h2></div><p className="section-heading-note">Core essentials and vintage-inspired pieces.<br/>One direction, made for everyday wear.</p></div>
          <div className="shop-toolbar" data-reveal><div className="filters" role="group" aria-label="Filter products">{collectionFilters.map((filter) => <button key={filter} type="button" className={activeFilter === filter ? "filter active" : "filter"} aria-pressed={activeFilter === filter} onClick={() => setActiveFilter(filter)}>{filter}</button>)}</div><span className="product-count">{catalogLoading ? "LOADING COLLECTION…" : `${visibleProducts.length} PIECES · LIVE CATALOG`}</span></div>
          {catalogError && <div className="catalog-state" role="alert"><p>THE COLLECTION COULDN'T LOAD.</p><span>{catalogError}</span><button type="button" className="underlined-link" onClick={() => { setCatalogLoading(true); setCatalogError(""); setCatalogAttempt((attempt) => attempt + 1); }}>TRY AGAIN <ArrowRight size={14}/></button></div>}
          {!catalogLoading && !catalogError && visibleProducts.length === 0 && <div className="catalog-state" role="status"><p>{catalogProducts.length ? "NO PIECES IN THIS COLLECTION YET." : "THE FIRST DROP IS IN PREPARATION."}</p><span>{catalogProducts.length ? "Try another collection filter." : "New pieces will appear here when the collection is ready."}</span>{activeFilter !== "ALL" && <button type="button" className="underlined-link" onClick={() => setActiveFilter("ALL")}>VIEW ALL PIECES <ArrowRight size={14}/></button>}</div>}
          <div className="product-grid" aria-live="polite" aria-busy={catalogLoading}>
            {catalogLoading && Array.from({ length: 3 }).map((_, index) => <div className="product-skeleton" key={index} aria-hidden="true"><div className="product-skeleton-image"/><div className="product-skeleton-line"/><div className="product-skeleton-line short"/></div>)}
            {visibleProducts.map((product, index) => <article className="product-card" key={product.id} data-reveal>
              <button className="product-image-button" onClick={() => setSelectedProduct(product)} aria-label={`View ${product.name}`}>
                {product.image ? <img className="product-image" src={product.image} alt={`${product.name} in ${product.color}`} width="1000" height="1300" loading="lazy" decoding="async" /> : <span className="product-image product-image-placeholder" aria-label="Product image coming soon"><strong>24</strong><span>TWENTY—FOURTH®</span><small>PRODUCT PHOTOGRAPHY COMING SOON</small></span>}
                <span className="product-tag">{product.tag}</span>
                {product.soldOut && <span className="product-availability product-availability-sold">SOLD OUT</span>}
                <span className="quick-view">QUICK VIEW <ArrowUpRight size={14}/></span>
              </button>
              <div className="product-info"><div><p className="product-category">{product.category} / 0{index + 1}</p><h3>{product.name}</h3><p className="product-color">{product.colorLabel}</p></div><span className="product-price">{productPriceLabel(product)}</span></div>
            </article>)}
          </div>
          <div className="shop-bottom" data-reveal><span>DESIGNED FOR DAILY ROTATION.</span><a href="#newsletter" className="underlined-link">GET DROP UPDATES <ArrowUpRight size={14}/></a></div>
        </section>

        <section className="campaign-section" id="journal">
          <div className="campaign-image" data-reveal><div className="campaign-image-inner"/></div>
          <div className="campaign-copy" data-reveal><p className="eyebrow">THE MODERN ROUTINE / CAMPAIGN 001</p><h2>MADE FOR<br/><em>THE EVERYDAY.</em></h2><p>For the people moving between work, creativity, and city life. Vintage character, modern identity, and pieces made to feel natural in your daily rotation.</p><a className="button button-light" href="#newsletter">GET DROP UPDATES <ArrowUpRight size={15}/></a><span className="campaign-number">24—001</span></div>
        </section>

        <section className="archive-section section-pad" id="archive">
          <div className="section-label" data-reveal><span>THE TWENTY-FOURTH ARCHIVE</span><span>VOL. 001 — THE MODERN ROUTINE</span></div>
          <div className="archive-heading" data-reveal>
            <p className="eyebrow">A STUDY IN EVERYDAY UNIFORM</p>
            <h2>BUILT TO BE<br/><em>WORN IN.</em></h2>
            <p>Not made for a moment. Made to become part of yours. Explore the details, the silhouettes, and the everyday scenes behind Twenty-Fourth.</p>
          </div>
          <div className="archive-grid">
            <article className="archive-card archive-card-large" data-reveal>
              <div className="archive-image archive-image-one" role="img" aria-label="Streetwear editorial featuring relaxed everyday styling"/>
              <div className="archive-card-caption"><span>STUDY 001 / SILHOUETTE</span><strong>THE EVERYDAY FORM</strong></div>
            </article>
            <article className="archive-card archive-card-offset" data-reveal>
              <div className="archive-image archive-image-two" role="img" aria-label="Close-up editorial of garment texture and construction"/>
              <div className="archive-card-caption"><span>STUDY 002 / DETAIL</span><strong>MADE IN THE DETAILS</strong></div>
            </article>
            <article className="archive-card archive-card-third" data-reveal>
              <div className="archive-image archive-image-three" role="img" aria-label="Urban fashion editorial in a concrete city setting"/>
              <div className="archive-card-caption"><span>STUDY 003 / MOVEMENT</span><strong>IN YOUR OWN ROUTINE</strong></div>
            </article>
          </div>
          <div className="archive-bottom"><span>TWENTY-FOURTH® — VINTAGE CHARACTER. MODERN IDENTITY.</span><a className="underlined-link" href="#shop">EXPLORE THE COLLECTION <ArrowUpRight size={14}/></a></div>
        </section>

        <section className="values-section section-pad">
          <div className="section-label" data-reveal><span>WHAT WE STAND FOR</span><span>THE 24 STANDARD</span></div>
          <div className="values-grid">
            <div data-reveal><span className="value-number">01</span><h3>ORIGINALITY<br/><em>WITH INTENT.</em></h3><p>Original artwork and a clear point of view, never borrowed identity.</p></div>
            <div data-reveal><span className="value-number">02</span><h3>QUALITY<br/><em>IN THE DETAILS.</em></h3><p>Fabric, fit, construction, and finishing deserve equal attention.</p></div>
            <div data-reveal><span className="value-number">03</span><h3>CUSTOMER<br/><em>TRUST.</em></h3><p>Clear product information and honest communication at every step.</p></div>
          </div>
        </section>

        <section className="community-section" id="community">
          <div className="community-copy" data-reveal>
            <p className="eyebrow">ONE NAME. ONE PRIDE. ONE LEGACY.</p>
            <h2>MORE THAN<br/><em>WHAT YOU WEAR.</em></h2>
            <p>Twenty-Fourth is shaped by the people who give each piece its character. A shared point of view, expressed in different ways.</p>
            <a className="button button-light" href="#newsletter">BE PART OF THE NEXT CHAPTER <ArrowUpRight size={15}/></a>
          </div>
          <div className="community-mark" aria-hidden="true"><span>TWENTY</span><strong>24</strong><span>FOURTH®</span></div>
        </section>

        <section className="newsletter-section section-pad" id="newsletter">
          <div className="newsletter-top" data-reveal><p className="eyebrow">STAY IN THE LOOP</p><span>THE 24 DISPATCH / 001</span></div>
          <div className="newsletter-content" data-reveal><h2>THE NEXT<br/><em>CHAPTER.</em></h2><div className="newsletter-form-wrap"><p>Join the dispatch list for new releases, campaign notes, and brand updates from Twenty-Fourth.</p><form className="newsletter-form" onSubmit={subscribe}><label className="sr-only" htmlFor="email">Email address</label><input id="email" type="email" name="email" autoComplete="email" spellCheck={false} placeholder="YOUR EMAIL ADDRESS…" value={email} onChange={(e) => setEmail(e.target.value)} required/><button type="submit" aria-label="Subscribe"><ArrowUpRight size={20}/></button></form><span className="form-note">YOUR EMAIL IS SAVED TO THE DISPATCH LIST. EMAIL UPDATES BEGIN AT LAUNCH.</span></div></div>
        </section>
        </div>
      </main>

      <footer className="footer">
        <div className="footer-main"><div className="footer-brand"><a className="footer-wordmark" href="#home">TWENTY—<br/>FOURTH<sup>®</sup></a><p>VINTAGE CHARACTER.<br/>MODERN IDENTITY.</p></div><div className="footer-links"><div><span className="footer-label">EXPLORE</span><a href="#shop">Shop all</a><a href="#story">Our story</a><a href="#archive">The archive</a><a href="#journal">Journal</a></div><div><span className="footer-label">FOLLOW ALONG</span><a href="#community">Community</a><span className="footer-coming-soon">Social links coming soon</span><span className="footer-coming-soon">Contact details coming soon</span></div></div></div>
        <div className="footer-bottom"><span>© 2026 TWENTY-FOURTH®. ALL RIGHTS RESERVED.</span><span>VINTAGE CHARACTER. MODERN IDENTITY.</span><a href="#home">BACK TO TOP ↑</a></div>
      </footer>

      {menuOpen && <div ref={menuRef} className="menu-overlay" id="mobile-menu" role="dialog" aria-modal="true" aria-label="Main menu"><button className="overlay-close" onClick={closeMenu} aria-label="Close menu"><X/></button><span className="eyebrow">TWENTY-FOURTH® / MENU</span><nav><a href="#shop" onClick={closeMenu}>SHOP <MoveUpRight/></a><a href="#drops" onClick={closeMenu}>CAMPAIGN <MoveUpRight/></a><a href="#identity" onClick={closeMenu}>IDENTITY <MoveUpRight/></a><a href="#journal" onClick={closeMenu}>JOURNAL <MoveUpRight/></a><a href="/account" onClick={closeMenu}>ACCOUNT <MoveUpRight/></a></nav><p>ONE NAME. ONE PRIDE. ONE LEGACY.</p></div>}

      {selectedProduct && <div className="modal-backdrop" onClick={() => setSelectedProduct(null)}>
        <div ref={dialogRef} className={selectedProduct.type === "bag" ? "modal bag-modal" : "modal product-modal premium-product-modal"} role="dialog" aria-modal="true" aria-labelledby="dialog-title" onClick={(e) => e.stopPropagation()}>
          <button className="modal-close" onClick={() => setSelectedProduct(null)} aria-label="Close"><X/></button>
          {selectedProduct.type === "bag" ? <><p className="eyebrow">YOUR SELECTION</p><h2 id="dialog-title">SHOPPING BAG <span>({bagCount})</span></h2>{bag.length === 0 ? <div className="empty-bag"><p>Your bag is taking it easy.</p><button className="button button-dark" onClick={() => setSelectedProduct(null)}>EXPLORE THE COLLECTION <ArrowRight size={15}/></button></div> : <><div className="bag-items">{bag.map((item) => <div className="bag-item" key={item.id}><img className="bag-thumb" src={item.image} alt="" width="90" height="115" loading="lazy" decoding="async" /><div className="bag-item-info"><h3>{item.name}</h3><p>{item.color} · {item.size}</p><strong>{money(item.price)}</strong><div className="quantity-control"><button onClick={() => updateQuantity(item.id, -1)} aria-label="Decrease quantity"><Minus size={13}/></button><span>{item.quantity}</span><button onClick={() => updateQuantity(item.id, 1)} disabled={item.stock_quantity != null && item.quantity >= Number(item.stock_quantity)} aria-label="Increase quantity"><Plus size={13}/></button></div></div></div>)}</div><div className="bag-total"><span>SUBTOTAL</span><strong>{money(bagTotal)}</strong></div><p className="checkout-note">You can submit an order request after signing in. Shipping and payment arrangements are confirmed separately.</p><a className="button button-dark full-button" href="/checkout">CONTINUE TO CHECKOUT <ArrowUpRight size={15}/></a></>}</> : <ProductDetailDialog key={selectedProduct.id} product={selectedProduct} onClose={() => setSelectedProduct(null)} onAddToBag={addToBag} />}
        </div>
      </div>}

      {notice && <div className="toast" role="status">{notice}</div>}
      <a className="floating-bag" href="#shop" onClick={(e) => { e.preventDefault(); setSelectedProduct({ type: "bag" }); }} aria-label="Open shopping bag"><ShoppingBag size={17}/><span>{bagCount}</span></a>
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
