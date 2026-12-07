import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, ArrowLeft, Sun, Moon,
  Menu, X, Plus, Minus, MoveUpRight
} from "lucide-react";

const money = (amount) => amount == null
  ? "PRICE TBA"
  : new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      maximumFractionDigits: 0
    }).format(amount);

const displayPrice = (product) => {
  if (product?.priceMin == null) return "PRICE TBA";
  if (product.priceMin === product.priceMax) return money(product.priceMin);
  return `${money(product.priceMin)} — ${money(product.priceMax)}`;
};

const editorialImages = [
  "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1100&q=85",
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1100&q=85",
  "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=1100&q=85",
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1100&q=85",
  "https://images.unsplash.com/photo-1521335629791-ce4aec67dd47?auto=format&fit=crop&w=1100&q=85"
];

function RevealWords({ children, className = "" }) {
  const ref = useRef(null);
  const words = String(children).split(" ");
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        node.classList.add("is-visible");
        observer.disconnect();
      }
    }, { threshold: 0.2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <p ref={ref} className={`dt-reveal-words ${className}`}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} style={{ transitionDelay: `${Math.min(index, 24) * 34}ms` }}>
          {word}<i> </i>
        </span>
      ))}
    </p>
  );
}

function ProductCard({ product, index, onOpen }) {
  return (
    <article className="dt-product-card">
      <button type="button" className="dt-product-visual" onClick={() => onOpen(product)} aria-label={`Open ${product.name} product details`}>
        {product.image
          ? <img src={product.image} alt={`${product.name} product view`} loading="lazy" decoding="async" />
          : <span className="dt-product-placeholder"><b>24</b><small>TWENTY—FOURTH®</small></span>}
        <span className="dt-product-index">0{index + 1} / 024</span>
        {product.soldOut && <span className="dt-sold-out">SOLD OUT</span>}
        <span className="dt-view-product">VIEW PIECE <ArrowUpRight size={15}/></span>
      </button>
      <div className="dt-product-meta">
        <div>
          <span>{product.category || "TWENTY—FOURTH"}</span>
          <h3>{product.name}</h3>
          <small>{product.colorLabel || "EVERYDAY ROTATION"}</small>
        </div>
        <strong>{displayPrice(product)}</strong>
      </div>
    </article>
  );
}

export default function DropTheoryExperience({
  products = [],
  visibleProducts = [],
  filters = ["ALL"],
  activeFilter = "ALL",
  onFilterChange = () => {},
  onProductOpen = () => {},
  onBagOpen = () => {},
  catalogLoading = false,
  catalogError = "",
  onRetry = () => {},
  email = "",
  setEmail = () => {},
  onSubscribe = () => {}
}) {
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem("twenty-fourth-theme") || "dark";
    } catch {
      return "dark";
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ringRotation, setRingRotation] = useState(0);
  const [ringDragging, setRingDragging] = useState(false);
  const ringPointer = useRef({ x: 0, rotation: 0 });
  const receiptTrack = useRef(null);
  const receiptDrag = useRef({ active: false, x: 0, scroll: 0 });
  const featuredProduct = products.find((product) => product.image) || products[0] || null;

  const collectionRows = useMemo(
    () => filters.filter((filter) => filter !== "ALL").map((filter) => ({
      name: filter,
      product: products.find((product) => product.category === filter)
    })),
    [filters, products]
  );

  const ringItems = useMemo(() => {
    const catalogItems = products.slice(0, 5).map((product) => ({
      image: product.image || editorialImages[0],
      label: product.name,
      product
    }));
    const filler = editorialImages.map((image, index) => ({
      image,
      label: [ "THE EVERYDAY FORM", "TEXTURE STUDY", "CITY UNIFORM", "AFTER HOURS", "THE ARCHIVE" ][index],
      product: null
    }));
    return [...catalogItems, ...filler].slice(0, 5);
  }, [products]);

  useEffect(() => {
    document.body.dataset.siteTheme = theme;
    try {
      window.localStorage.setItem("twenty-fourth-theme", theme);
    } catch {
      // The theme still works for this visit when storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleHeroPointer = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty("--pointer-x", `${x}%`);
    event.currentTarget.style.setProperty("--pointer-y", `${y}%`);
  };

  const startRingDrag = (event) => {
    setRingDragging(true);
    ringPointer.current = { x: event.clientX, rotation: ringRotation };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const moveRingDrag = (event) => {
    if (!ringDragging) return;
    setRingRotation(ringPointer.current.rotation + (event.clientX - ringPointer.current.x) * 0.55);
  };
  const stopRingDrag = () => setRingDragging(false);

  const startReceiptDrag = (event) => {
    if (!receiptTrack.current) return;
    receiptDrag.current = {
      active: true,
      x: event.clientX,
      scroll: receiptTrack.current.scrollLeft
    };
  };
  const moveReceiptDrag = (event) => {
    if (!receiptDrag.current.active || !receiptTrack.current) return;
    receiptTrack.current.scrollLeft = receiptDrag.current.scroll - (event.clientX - receiptDrag.current.x);
  };
  const stopReceiptDrag = () => { receiptDrag.current.active = false; };

  const jumpTo = (id) => {
    setMobileMenuOpen(false);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <div className={`dt-experience dt-theme-${theme}`}>
      <div className="dt-topline">
        <span>INDEPENDENT STREETWEAR / MANILA, PH</span>
        <span className="dt-topline-center">DROP 001 — THE EVERYDAY ARCHIVE</span>
        <span>EST. TWENTY—FOURTH®</span>
      </div>

      <section className="dt-hero" id="home" onPointerMove={handleHeroPointer}>
        <div className="dt-hero-glow" aria-hidden="true"/>
        <div className="dt-hero-grid">
          <div className="dt-hero-content">
            <div className="dt-hero-kicker"><span className="dt-pulse-dot"/> A NEW POINT OF VIEW / 2026</div>
            <h1 className="dt-hero-title">
              <span>VINTAGE</span>
              <span className="dt-title-serif">CHARACTER.</span>
              <span>MODERN</span>
              <span className="dt-title-outline">IDENTITY.</span>
            </h1>
            <div className="dt-hero-bottom">
              <p>Considered pieces for the everyday.<br/>Built with character. Worn your way.</p>
              <button type="button" className="dt-circle-link" onClick={() => jumpTo("shop")} aria-label="Explore the collection">
                <ArrowDownRight size={24}/>
              </button>
            </div>
          </div>
          <div className="dt-hero-art">
            <div className="dt-hero-photo" style={{ backgroundImage: `linear-gradient(180deg,rgba(14,14,13,.04),rgba(14,14,13,.18)),url("${featuredProduct?.image || editorialImages[0]}")` }}/>
            <div className="dt-hero-photo-grain" aria-hidden="true"/>
            <div className="dt-hero-side-label">TWENTY—FOURTH® / PHILIPPINES</div>
            <div className="dt-hero-edition"><span>THE FIRST RELEASE</span><b>24</b><span>EDITION / 001</span></div>
            {featuredProduct && (
              <button type="button" className="dt-floating-product" onClick={() => onProductOpen(featuredProduct)}>
                <span className="dt-floating-product-image">
                  {featuredProduct.image
                    ? <img src={featuredProduct.image} alt="" />
                    : <b>24</b>}
                </span>
                <span className="dt-floating-copy">
                  <small>THE CURRENT ROTATION</small>
                  <strong>{featuredProduct.name}</strong>
                  <span>{displayPrice(featuredProduct)} <ArrowUpRight size={13}/></span>
                </span>
              </button>
            )}
            <span className="dt-image-coordinate">14° 35' N / 120° 59' E</span>
          </div>
        </div>
        <div className="dt-hero-foot">
          <span>01 / 04 — FORM FOLLOWS FEELING</span>
          <span>SCROLL TO EXPLORE <ArrowDownRight size={13}/></span>
        </div>
      </section>

      <section className="dt-tape-wall" aria-label="Brand statements">
        <div className="dt-tape dt-tape-one"><div>BUILT FOR THE EVERYDAY <b>✳</b> WORN YOUR WAY <b>✳</b> VINTAGE CHARACTER <b>✳</b> </div></div>
        <div className="dt-tape dt-tape-two"><div>NOT MADE TO BLEND IN <b>✳</b> MODERN IDENTITY <b>✳</b> TWENTY—FOURTH® <b>✳</b> </div></div>
      </section>

      <section className="dt-manifesto" id="about">
        <div className="dt-section-meta">
          <span>01 / THE MANIFESTO</span>
          <span>VINTAGE CHARACTER. MODERN IDENTITY.</span>
        </div>
        <div className="dt-manifesto-layout">
          <p className="dt-side-note">A DIFFERENT KIND<br/>OF EVERYDAY.</p>
          <div className="dt-manifesto-main">
            <p className="dt-manifesto-label">WE BELIEVE WHAT YOU WEAR SHOULD FEEL LIKE YOU.</p>
            <RevealWords className="dt-manifesto-text">Not another trend to follow. A uniform to make your own.</RevealWords>
            <div className="dt-manifesto-foot">
              <span>THE 24 STANDARD / 001</span>
              <p>Relaxed proportions, lasting character, and details that belong to the wearer. A modern wardrobe with a point of view.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="dt-drop" id="drops">
        <div className="dt-drop-visual">
          <div className="dt-drop-visual-sticky">
            <div className="dt-drop-image" style={{ backgroundImage: `url("${featuredProduct?.image || editorialImages[1]}")` }}/>
            <div className="dt-drop-image-overlay"/>
            <span className="dt-drop-vertical">DROP 001 / THE EVERYDAY ARCHIVE</span>
            <span className="dt-drop-edition-mark">24<span>—</span>001</span>
            {featuredProduct && <button type="button" className="dt-drop-image-cta" onClick={() => onProductOpen(featuredProduct)}>DISCOVER THE PIECE <ArrowUpRight size={14}/></button>}
          </div>
        </div>
        <div className="dt-drop-copy">
          <div className="dt-section-meta dt-section-meta-light"><span>02 / THE FIRST DROP</span><span>CORE COLLECTION</span></div>
          <p className="dt-eyebrow">A STUDY IN EVERYDAY UNIFORM</p>
          <h2>THE EVERYDAY<br/><em>ARCHIVE.</em></h2>
          <p className="dt-drop-description">A collection rooted in the familiar and made distinct through character. Easy silhouettes, deliberate details, and pieces that move naturally through your day.</p>
          <div className="dt-drop-specs">
            <div><span>COLLECTION</span><b>CORE 001 / VINTAGE</b></div>
            <div><span>RELEASE STATUS</span><b>VIEW AVAILABLE PIECES</b></div>
            <div><span>NEXT RELEASE</span><b>DATE TO BE ANNOUNCED</b></div>
          </div>
          <button type="button" className="dt-arrow-button" onClick={() => jumpTo("shop")}>EXPLORE THE COLLECTION <ArrowUpRight size={17}/></button>
          <div className="dt-drop-counter"><span>01</span><i/><span>04</span></div>
        </div>
      </section>

      <section className="dt-shop" id="shop">
        <div className="dt-shop-heading">
          <div>
            <div className="dt-section-meta"><span>03 / THE SHOP</span><span>SELECTED PIECES / 001</span></div>
            <p className="dt-eyebrow">THE COLLECTION</p>
            <h2>FIND YOUR<br/><em>EVERYDAY.</em></h2>
          </div>
          <p className="dt-shop-intro">A considered rotation of vintage-inspired essentials and modern streetwear. Explore each piece, then make it your own.</p>
        </div>
        <div className="dt-shop-toolbar">
          <div className="dt-filter-list" role="group" aria-label="Filter by collection">
            {filters.map((filter) => (
              <button key={filter} type="button" className={activeFilter === filter ? "is-active" : ""} aria-pressed={activeFilter === filter} onClick={() => onFilterChange(filter)}>{filter}</button>
            ))}
          </div>
          <span>{catalogLoading ? "LOADING COLLECTION…" : `${visibleProducts.length} PIECES`}</span>
        </div>
        {catalogError && (
          <div className="dt-catalog-message" role="alert">
            <strong>THE COLLECTION COULDN'T LOAD.</strong>
            <span>{catalogError}</span>
            <button type="button" onClick={onRetry}>TRY AGAIN <ArrowRight size={14}/></button>
          </div>
        )}
        {!catalogLoading && !catalogError && visibleProducts.length === 0 && (
          <div className="dt-catalog-empty" role="status">
            <span>THE FIRST DROP IS IN PREPARATION.</span>
            <p>Approved product details will appear here once they are ready.</p>
          </div>
        )}
        <div className="dt-product-grid" aria-live="polite" aria-busy={catalogLoading}>
          {catalogLoading
            ? Array.from({ length: 3 }).map((_, index) => <div className="dt-product-loading" key={index}><div/><span/><i/></div>)
            : visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} onOpen={onProductOpen}/>)}
        </div>
        <div className="dt-shop-bottom">
          <span>NO SEASON REQUIRED. JUST GOOD PIECES.</span>
          <button type="button" onClick={() => { onFilterChange("ALL"); jumpTo("shop"); }}>VIEW ALL PIECES <ArrowRight size={14}/></button>
        </div>
      </section>

      <section className="dt-category-section">
        <div className="dt-section-meta"><span>04 / FIND YOUR FORM</span><span>COLLECTION INDEX</span></div>
        <div className="dt-category-layout">
          <div>
            <p className="dt-eyebrow">EXPLORE BY DIRECTION</p>
            <h2>THE PIECES<br/><em>THAT MOVE YOU.</em></h2>
          </div>
          <div className="dt-category-list">
            {collectionRows.length ? collectionRows.map((row, index) => (
              <button key={row.name} type="button" className="dt-category-row" onMouseEnter={(event) => event.currentTarget.classList.add("is-hovered")} onMouseLeave={(event) => event.currentTarget.classList.remove("is-hovered")} onClick={() => { onFilterChange(row.name); jumpTo("shop"); }}>
                <span>0{index + 1}</span>
                <strong>{row.name}</strong>
                <small>{row.product ? "EXPLORE COLLECTION" : "COMING INTO ROTATION"}</small>
                <span className="dt-category-preview" style={{ backgroundImage: `url("${row.product?.image || editorialImages[index % editorialImages.length]}")` }}/>
                <ArrowUpRight size={18}/>
              </button>
            )) : (
              <div className="dt-category-empty">COLLECTION DIRECTIONS WILL APPEAR HERE WHEN THE CATALOG IS READY.</div>
            )}
          </div>
        </div>
      </section>

      <section className="dt-lookbook" id="lookbook">
        <div className="dt-lookbook-heading">
          <div className="dt-section-meta dt-section-meta-light"><span>05 / THE LOOKBOOK</span><span>ROTATE YOUR VIEW</span></div>
          <p className="dt-eyebrow">A VISUAL STUDY</p>
          <h2>WORN IN<br/><em>YOUR WORLD.</em></h2>
          <p>Move through the frames. Explore the pieces, the texture, and the everyday moments that shape the Twenty-Fourth point of view.</p>
        </div>
        <div
          className={`dt-ring-stage ${ringDragging ? "is-dragging" : ""}`}
          onPointerDown={startRingDrag}
          onPointerMove={moveRingDrag}
          onPointerUp={stopRingDrag}
          onPointerCancel={stopRingDrag}
          onLostPointerCapture={stopRingDrag}
          role="group"
          aria-label="Interactive rotating lookbook. Drag horizontally to rotate."
        >
          <div className="dt-ring-hint"><ArrowLeft size={14}/> DRAG TO EXPLORE <ArrowRight size={14}/></div>
          <div className="dt-ring" style={ringDragging ? { transform: `rotateY(${ringRotation}deg)` } : undefined}>
            {ringItems.map((item, index) => (
              <button
                key={`${item.label}-${index}`}
                type="button"
                className="dt-ring-card"
                style={{ "--ring-angle": `${index * 72}deg`, "--ring-image": `url("${item.image}")` }}
                onClick={() => item.product && onProductOpen(item.product)}
                aria-label={item.product ? `View ${item.product.name}` : item.label}
                disabled={!item.product}
              >
                <span className="dt-ring-image" style={{ backgroundImage: `url("${item.image}")` }}/>
                <span className="dt-ring-card-label">0{index + 1} / {item.label}</span>
              </button>
            ))}
          </div>
          <div className="dt-ring-ground" aria-hidden="true"/>
        </div>
        <div className="dt-lookbook-footer"><span>TWENTY—FOURTH® / LOOKBOOK 001</span><span>DRAG / ROTATE / DISCOVER</span></div>
      </section>

      <section className="dt-journal" id="journal">
        <div className="dt-section-meta"><span>06 / FIELD NOTES</span><span>OBSERVATIONS ON EVERYDAY STYLE</span></div>
        <div className="dt-journal-heading"><h2>THE DETAILS<br/><em>MAKE THE PIECE.</em></h2><p>Notes on the garments, references, and small decisions that make a wardrobe feel personal.</p></div>
        <div className="dt-journal-grid">
          <article className="dt-journal-card dt-journal-feature">
            <div className="dt-journal-image" style={{ backgroundImage: `url("${editorialImages[2]}")` }}><span>FIELD NOTE / 001</span></div>
            <p>01 — THE EVERYDAY UNIFORM</p><h3>STYLE IS BUILT<br/>IN THE DETAILS.</h3><span>Shape, texture, and the pieces you return to.</span>
          </article>
          <article className="dt-journal-card">
            <div className="dt-journal-image" style={{ backgroundImage: `url("${editorialImages[3]}")` }}><span>FIELD NOTE / 002</span></div>
            <p>02 — FORM & FUNCTION</p><h3>MAKE ROOM<br/>FOR YOUR OWN.</h3><span>Wear the clothes. Let them become yours.</span>
          </article>
          <article className="dt-journal-card">
            <div className="dt-journal-image" style={{ backgroundImage: `url("${editorialImages[4]}")` }}><span>FIELD NOTE / 003</span></div>
            <p>03 — THE LONG ROTATION</p><h3>KEEP WHAT<br/>FEELS RIGHT.</h3><span>A personal archive is always in progress.</span>
          </article>
        </div>
      </section>

      <section className="dt-receipts">
        <div className="dt-section-meta dt-section-meta-light"><span>07 / THE 24 STANDARD</span><span>FIELD NOTES — BRAND PRINCIPLES</span></div>
        <div className="dt-receipt-heading"><p className="dt-eyebrow">MORE THAN A MOMENT</p><h2>MADE TO BE<br/><em>WORN YOUR WAY.</em></h2></div>
        <div className="dt-receipt-track-wrap">
          <div
            ref={receiptTrack}
            className="dt-receipt-track"
            onPointerDown={startReceiptDrag}
            onPointerMove={moveReceiptDrag}
            onPointerUp={stopReceiptDrag}
            onPointerLeave={stopReceiptDrag}
            onPointerCancel={stopReceiptDrag}
          >
            <article className="dt-receipt"><span>THE 24 STANDARD / 001</span><b>01</b><h3>ORIGINALITY<br/>WITH INTENT.</h3><p>A point of view that feels personal, not borrowed.</p><i>TWENTY—FOURTH®</i></article>
            <article className="dt-receipt dt-receipt-dark"><span>THE 24 STANDARD / 002</span><b>02</b><h3>QUALITY IN<br/>THE DETAILS.</h3><p>Fit, finish, and construction deserve attention.</p><i>TWENTY—FOURTH®</i></article>
            <article className="dt-receipt"><span>THE 24 STANDARD / 003</span><b>03</b><h3>YOUR STYLE.<br/>YOUR STORY.</h3><p>Clothing is a canvas. The wearer gives it meaning.</p><i>TWENTY—FOURTH®</i></article>
            <article className="dt-receipt dt-receipt-outline"><span>THE 24 STANDARD / 004</span><b>04</b><h3>TRUST IS<br/>ALWAYS IN.</h3><p>Clear information. Honest updates. No guesswork.</p><i>TWENTY—FOURTH®</i></article>
          </div>
        </div>
        <p className="dt-receipt-instruction">DRAG TO MOVE THROUGH THE NOTES <ArrowRight size={14}/></p>
      </section>

      <section className="dt-dispatch" id="dispatch">
        <div className="dt-dispatch-top"><span>08 / THE DISPATCH</span><span>KEEP CLOSE TO THE NEXT RELEASE</span></div>
        <div className="dt-dispatch-content">
          <div><p className="dt-eyebrow">NO NOISE. JUST GOOD THINGS.</p><h2>THE NEXT<br/><em>CHAPTER.</em></h2></div>
          <div className="dt-dispatch-form-wrap">
            <p>Get the occasional note on new releases, campaign stories, and what is next for Twenty-Fourth.</p>
            <form onSubmit={onSubscribe} className="dt-dispatch-form">
              <label className="dt-sr-only" htmlFor="dt-email">Email address</label>
              <input id="dt-email" type="email" name="email" autoComplete="email" placeholder="YOUR EMAIL ADDRESS" value={email} onChange={(event) => setEmail(event.target.value)} required />
              <button type="submit" aria-label="Join the dispatch list"><ArrowUpRight size={19}/></button>
            </form>
            <small>YOUR EMAIL IS SAVED TO THE DISPATCH LIST. EMAIL UPDATES BEGIN AT LAUNCH.</small>
          </div>
        </div>
      </section>

      <section className="dt-faq" id="faq">
        <div className="dt-section-meta"><span>09 / GOOD TO KNOW</span><span>THE DETAILS, CLEARLY.</span></div>
        <div className="dt-faq-layout">
          <div><p className="dt-eyebrow">BEFORE YOU CHECK OUT</p><h2>COMMON<br/><em>QUESTIONS.</em></h2></div>
          <div className="dt-faq-list">
            <details><summary>ARE ONLINE PAYMENTS AVAILABLE? <Plus size={16}/></summary><p>Online payment is not enabled yet. Order requests and payment arrangements are confirmed separately through the store team.</p></details>
            <details><summary>HOW DO I KNOW IF A SIZE IS AVAILABLE? <Plus size={16}/></summary><p>Open a product to review its listed color, size, and availability. Only variants with stock can be added to the bag.</p></details>
            <details><summary>WHEN IS THE NEXT DROP? <Plus size={16}/></summary><p>The next release date has not been announced. Join the dispatch list for updates when launch information is confirmed.</p></details>
            <details><summary>WHERE IS TWENTY—FOURTH BASED? <Plus size={16}/></summary><p>Twenty-Fourth is an independent clothing label from the Philippines.</p></details>
          </div>
        </div>
      </section>

      <footer className="dt-footer">
        <div className="dt-footer-top">
          <div className="dt-footer-brand">
            <p>INDEPENDENT STREETWEAR / PHILIPPINES</p>
            <a href="#home" aria-label="Back to top">TWENTY—<br/><em>FOURTH®</em></a>
            <span>VINTAGE CHARACTER. MODERN IDENTITY.</span>
          </div>
          <div className="dt-footer-link-columns">
            <div><span>EXPLORE</span><a href="#shop">SHOP THE DROP</a><a href="#drops">THE DROPS</a><a href="#lookbook">LOOKBOOK</a><a href="#journal">FIELD NOTES</a></div>
            <div><span>TWENTY—FOURTH</span><a href="#about">OUR POINT OF VIEW</a><a href="#faq">FAQ</a><a href="/account">ACCOUNT</a><button type="button" onClick={onBagOpen}>SHOPPING BAG</button></div>
          </div>
        </div>
        <div className="dt-footer-bottom"><span>© 2026 TWENTY—FOURTH®. ALL RIGHTS RESERVED.</span><span>MADE FOR THE EVERYDAY.</span><a href="#home">BACK TO TOP ↑</a></div>
      </footer>
      {mobileMenuOpen && (
        <div className="dt-mobile-menu" role="dialog" aria-modal="true" aria-label="Store navigation">
          <button type="button" className="dt-mobile-close" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu"><X size={22}/></button>
          <span>TWENTY—FOURTH® / NAVIGATION</span>
          {[[ "SHOP", "shop" ], [ "DROPS", "drops" ], [ "LOOKBOOK", "lookbook" ], [ "JOURNAL", "journal" ], [ "ABOUT", "about" ], [ "FAQ", "faq" ]].map(([label, id], index) => (
            <button type="button" key={id} onClick={() => jumpTo(id)}><small>0{index + 1}</small>{label}<MoveUpRight size={20}/></button>
          ))}
          <a href="/account">ACCOUNT <MoveUpRight size={18}/></a>
        </div>
      )}
      <div className="dt-utility-bar">
        <button type="button" onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
          {theme === "dark" ? <Sun size={15}/> : <Moon size={15}/>} {theme === "dark" ? "LIGHT MODE" : "DARK MODE"}
        </button>
        <button type="button" onClick={onBagOpen}>BAG <ArrowUpRight size={14}/></button>
        <button type="button" className="dt-mobile-menu-button" onClick={() => setMobileMenuOpen(true)}><Menu size={17}/> MENU</button>
      </div>
    </div>
  );
}
