import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight, ArrowDownRight, ArrowRight, ArrowLeft,
  Menu, X, Plus, Minus
} from "lucide-react";

const campaignImages = [
  "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1500&q=88",
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1500&q=88",
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1500&q=88",
  "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=1500&q=88",
  "https://images.unsplash.com/photo-1521335629791-ce4aec67dd47?auto=format&fit=crop&w=1500&q=88",
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1500&q=88"
];

const formatPrice = (amount) => amount == null
  ? "PRICE TBA"
  : new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 }).format(amount);

const priceLabel = (product) => {
  if (product?.priceMin == null) return "PRICE TBA";
  if (product.priceMin === product.priceMax) return formatPrice(product.priceMin);
  return `${formatPrice(product.priceMin)} — ${formatPrice(product.priceMax)}`;
};

function CampaignPoster({ image, number, title, accent, note, className = "", href = "#shop", action = "EXPLORE" }) {
  return (
    <article className={`noir-poster ${className}`}>
      <div className="noir-poster-image" role="img" aria-label={`Campaign photograph ${number}: ${note}`} style={{ backgroundImage: `url("${image}")` }}/>
      <div className="noir-poster-shade"/>
      <div className="noir-poster-top"><b>TWENTY—FOURTH®</b><span>CAMPAIGN / {number}</span></div>
      <div className="noir-poster-word" aria-hidden="true">24</div>
      <div className="noir-poster-orbit" aria-hidden="true">
        <svg viewBox="0 0 540 640" preserveAspectRatio="none">
          <path d="M-35 260 C35 15 380 6 510 225 C620 410 390 555 175 460 C5 390 85 170 300 175 C500 180 525 510 280 590"/>
          <path d="M-20 290 C55 55 365 40 480 230 C580 395 375 510 190 435 C45 375 100 205 295 200 C455 195 490 475 300 555"/>
        </svg>
      </div>
      <div className="noir-poster-copy">
        <span>{note}</span>
        <h3>{title}</h3>
        {accent && <b>{accent}</b>}
      </div>
      <div className="noir-poster-code"><span>24 / {number}</span><span>PHILIPPINES · 001</span></div>
      <a className="noir-poster-action" href={href}>{action} <ArrowUpRight size={13}/></a>
    </article>
  );
}

function ProductCard({ product, index, onOpen }) {
  return (
    <article className="noir-product">
      <button type="button" className="noir-product-image" onClick={() => onOpen(product)} aria-label={`View ${product.name}`}>
        {product.image
          ? <img src={product.image} alt={`${product.name} product photography`} width="1000" height="1250" loading="lazy" decoding="async"/>
          : <span className="noir-product-placeholder"><b>24</b><small>TWENTY—FOURTH®</small></span>}
        <span className="noir-product-count">0{index + 1} / 024</span>
        {product.soldOut && <span className="noir-product-sold">SOLD OUT</span>}
        <span className="noir-product-open">VIEW PRODUCT <ArrowUpRight size={15}/></span>
      </button>
      <div className="noir-product-info">
        <div><small>{product.category || "CORE 001"}</small><h3>{product.name}</h3><span>{product.colorLabel || "EVERYDAY ROTATION"}</span></div>
        <strong>{priceLabel(product)}</strong>
      </div>
    </article>
  );
}

export default function NoirCampaignExperience({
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
  const [campaignIndex, setCampaignIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const heroRef = useRef(null);
  const menuRef = useRef(null);
  const productShowcase = useMemo(() => products.filter((product) => product.image).slice(0, 3), [products]);
  const featured = productShowcase[0] || products[0] || null;

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = document.querySelectorAll(".noir-reveal");
    if (reduced) {
      nodes.forEach((node) => node.classList.add("is-in"));
      return;
    }
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-in"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -35px 0px" });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [products.length, visibleProducts.length]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const firstControl = menuRef.current?.querySelector("button:not([disabled]), a[href]");
    firstControl?.focus();
    const trapFocus = (event) => {
      if (event.key !== "Tab") return;
      const controls = menuRef.current?.querySelectorAll("button:not([disabled]), a[href]");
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
    window.addEventListener("keydown", trapFocus);
    return () => {
      window.removeEventListener("keydown", trapFocus);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        return;
      }

      // Keep campaign shortcuts local to the lookbook controls. Never steal arrow
      // keys from form fields, editable content, or other page interactions.
      const target = event.target;
      const isEditable = target instanceof Element && target.closest(
        'input, textarea, select, [contenteditable="true"], [role="textbox"]'
      );
      if (
        isEditable ||
        menuOpen ||
        !target.closest?.(".noir-billboard") ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      ) return;

      if (event.key === "ArrowRight") setCampaignIndex((value) => (value + 1) % 3);
      if (event.key === "ArrowLeft") setCampaignIndex((value) => (value + 2) % 3);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const scrollTo = (id) => {
    setMenuOpen(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  const posterImages = [
    featured?.image || campaignImages[0],
    productShowcase[1]?.image || campaignImages[1],
    productShowcase[2]?.image || campaignImages[2]
  ];

  return (
    <div className="noir-experience">
      <div className="noir-microbar">
        <span>INDEPENDENT CLOTHING LABEL / PHILIPPINES</span>
        <span className="noir-microbar-center">STREETWEAR · VINTAGE · LIFESTYLE</span>
        <span>EST. 2024 / TWENTY—FOURTH®</span>
      </div>

      <nav className="noir-topnav" aria-label="Main navigation">
        <a className="noir-topnav-logo" href="#campaign"><span aria-hidden="true">✳</span><b>TWENTY—FOURTH<sup>®</sup></b></a>
        <div className="noir-topnav-links">
          <a href="#shop">SHOP</a>
          <a href="#drops">DROPS</a>
          <a href="#journal">JOURNAL</a>
          <a href="#identity">ABOUT</a>
          <a href="#faq">FAQ</a>
        </div>
        <div className="noir-topnav-actions">
          <a href="/account">ACCOUNT <ArrowUpRight size={13}/></a>
          <button type="button" onClick={onBagOpen}>BAG <ArrowUpRight size={13}/></button>
          <button type="button" className="noir-topnav-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation" aria-expanded={menuOpen} aria-controls="noir-navigation"><Menu size={18}/></button>
        </div>
      </nav>

      <section className="noir-hero" id="campaign" ref={heroRef}>
        <div className="noir-hero-bg-type" aria-hidden="true">24</div>
        <div className="noir-hero-copy">
          <div className="noir-index-line noir-reveal"><span className="noir-live-dot"/> EST. 2024 / STREETWEAR · VINTAGE · LIFESTYLE</div>
          <h1 className="noir-display noir-reveal">
            <span>TWENTY—</span>
            <span className="noir-outline">FOURTH<sup>®</sup></span>
          </h1>
          <div className="noir-hero-category noir-reveal">STREETWEAR / VINTAGE / LIFESTYLE</div>
          <div className="noir-hero-bottom noir-reveal">
            <p>More than just clothes.<br/>It's a lifestyle.</p>
            <button type="button" className="noir-circle-arrow" onClick={() => scrollTo("shop")} aria-label="Explore the collection"><ArrowDownRight size={23}/></button>
          </div>
          <div className="noir-hero-foot"><span>MANILA / PH</span><span>CORE 001 — FIRST RELEASE</span></div>
        </div>

        <div className="noir-hero-art">
          <div className="noir-hero-image" style={{ backgroundImage: `url("${featured?.image || campaignImages[0]}")` }}/>
          <div className="noir-image-contrast"/>
          <div className="noir-art-word" aria-hidden="true">24</div>
          <div className="noir-hero-script" aria-hidden="true">Twenty<br/>Fourth</div>
          <div className="noir-orbit noir-orbit-one" aria-hidden="true"/>
          <div className="noir-orbit noir-orbit-two" aria-hidden="true"/>
          <div className="noir-orbit noir-orbit-three" aria-hidden="true"/>
          <div className="noir-hero-sticker"><span>THE</span><b>24</b><span>STANDARD</span></div>
          <div className="noir-hero-caption"><span>FIG. 001 — THE MODERN UNIFORM</span><span>24 / 001</span></div>
          {featured && (
            <button type="button" className="noir-feature-card" onClick={() => onProductOpen(featured)}>
              <span className="noir-feature-thumb">{featured.image ? <img src={featured.image} alt=""/> : <b>24</b>}</span>
              <span><small>FEATURED PIECE</small><strong>{featured.name}</strong><i>{priceLabel(featured)} <ArrowUpRight size={12}/></i></span>
            </button>
          )}
        </div>
        <div className="noir-hero-sidecode">TWENTY—FOURTH® / VISUAL IDENTITY / 2026</div>
      </section>

      <section className="noir-marquee" aria-label="Brand statement">
        <div className="noir-marquee-track">
          <span>BUILT FOR THE EVERYDAY <b>✳</b> ROOTED IN CHARACTER <b>✳</b> OWN YOUR IDENTITY <b>✳</b> TWENTY—FOURTH® <b>✳</b></span>
          <span aria-hidden="true">BUILT FOR THE EVERYDAY <b>✳</b> ROOTED IN CHARACTER <b>✳</b> OWN YOUR IDENTITY <b>✳</b> TWENTY—FOURTH® <b>✳</b></span>
        </div>
      </section>

      <section className="noir-campaign" id="drops">
        <div className="noir-section-heading noir-reveal">
          <span>01 / EXPLORE TWENTY—FOURTH</span>
          <span>THE DROP · THE COLLECTION · THE JOURNAL</span>
        </div>
        <div className="noir-poster-grid">
          <CampaignPoster image={posterImages[0]} number="001" title={<>THE<br/>DROP.</>} accent="NEW RELEASES / 2024" note="FRESH FROM THE ARCHIVE" href="#shop" action="SHOP THE DROP" className="noir-poster-tall noir-reveal"/>
          <CampaignPoster image={posterImages[1]} number="002" title={<>OUR<br/>COLLECTION.</>} accent="EVERYDAY ESSENTIALS" note="PIECES FOR YOUR ROTATION" href="#shop" action="SHOP NOW" className="noir-poster-lime noir-reveal"/>
          <CampaignPoster image={posterImages[2]} number="003" title={<>THE<br/>JOURNAL.</>} accent="PEOPLE / PLACES / CULTURE" note="A LOOK INTO OUR WORLD" href="#journal" action="READ MORE" className="noir-poster-light noir-reveal"/>
        </div>
        <div className="noir-campaign-bottom"><span>TWENTY—FOURTH® / INDEPENDENT STREETWEAR</span><span>01 — 03 / BRAND EXPERIENCE</span></div>
      </section>

      <section className="noir-identity" id="identity">
        <div className="noir-identity-top noir-reveal"><span>02 / THE BRAND POINT OF VIEW</span><span>NOT JUST ANOTHER THING TO WEAR.</span></div>
        <div className="noir-identity-main">
          <div className="noir-identity-aside noir-reveal"><span>ONE NAME.<br/>ONE PRIDE.<br/>ONE LEGACY.</span><b>24<sup>®</sup></b></div>
          <div className="noir-identity-copy noir-reveal">
            <p className="noir-kicker">A UNIFORM WITH CHARACTER</p>
            <h2>MINIMAL IN TONE.<br/><em>BOLD IN IDENTITY.</em></h2>
            <p>Twenty-Fourth brings the lasting character of vintage clothing into modern streetwear. A clear point of view, considered proportions, and everyday pieces that feel personal from the first wear.</p>
            <button type="button" className="noir-text-link" onClick={() => scrollTo("shop")}>DISCOVER THE COLLECTION <ArrowUpRight size={15}/></button>
          </div>
        </div>
        <div className="noir-identity-ribbon" aria-hidden="true"><span>TWENTY—FOURTH®</span><b>24</b><span>VINTAGE CHARACTER. MODERN IDENTITY.</span></div>
      </section>

      <section className="noir-shop" id="shop">
        <div className="noir-shop-top noir-reveal">
          <div><span className="noir-section-index">03 / THE COLLECTION</span><p className="noir-kicker">CORE PIECES / FIRST RELEASE</p><h2>THE EVERYDAY<br/><em>ROTATION.</em></h2></div>
          <p className="noir-shop-intro">Vintage-inspired staples and modern streetwear. Explore the pieces, check the available variants, and find what belongs in your rotation.</p>
        </div>
        <div className="noir-shop-toolbar">
          <div className="noir-filters" role="group" aria-label="Filter products">
            {filters.map((filter) => <button key={filter} type="button" className={activeFilter === filter ? "is-active" : ""} onClick={() => onFilterChange(filter)} aria-pressed={activeFilter === filter}>{filter}</button>)}
          </div>
          <span>{catalogLoading ? "LOADING PIECES…" : `${String(visibleProducts.length).padStart(2, "0")} / ${String(products.length).padStart(2, "0")} PIECES`}</span>
        </div>
        {catalogError && <div className="noir-catalog-message" role="alert"><b>CATALOG UNAVAILABLE</b><span>{catalogError}</span><button type="button" onClick={onRetry}>RETRY <ArrowRight size={14}/></button></div>}
        {!catalogLoading && !catalogError && visibleProducts.length === 0 && <div className="noir-catalog-empty"><b>THE NEXT PIECES ARE IN PREPARATION.</b><span>Approved products will appear here once they are ready.</span></div>}
        <div className="noir-product-grid" aria-live="polite" aria-busy={catalogLoading}>
          {catalogLoading
            ? Array.from({ length: 3 }).map((_, index) => <div className="noir-product-skeleton" key={index}><div/><span/><i/></div>)
            : visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} onOpen={onProductOpen}/>)}
        </div>
        <div className="noir-shop-foot"><span>DESIGNED FOR DAILY ROTATION.</span><button type="button" onClick={() => { onFilterChange("ALL"); scrollTo("shop"); }}>VIEW ALL PIECES <ArrowUpRight size={14}/></button></div>
      </section>

      <section className="noir-billboard" id="lookbook">
        <div className="noir-billboard-photo" style={{ backgroundImage: `url("${campaignImages[campaignIndex + 1]}")` }}/>
        <div className="noir-billboard-scrim"/>
        <div className="noir-billboard-large" aria-hidden="true">24</div>
        <div className="noir-billboard-graphic" aria-hidden="true"><svg viewBox="0 0 800 580"><path d="M-20 250 C130 -80 560 -50 755 170 C940 385 560 650 250 430 C10 260 210 80 440 180 C690 290 630 620 385 650"/><path d="M-5 290 C135 5 540 -10 715 185 C860 350 560 585 270 400 C75 275 230 130 430 210 C620 285 600 560 395 600"/></svg></div>
        <div className="noir-billboard-copy noir-reveal">
          <span>04 / CAMPAIGN APPLICATION</span>
          <p>TWENTY—FOURTH® PRESENTS</p>
          <h2>MADE FOR<br/><em>MOVEMENT.</em></h2>
          <button type="button" onClick={() => scrollTo("shop")}>EXPLORE THE DROP <ArrowUpRight size={16}/></button>
        </div>
        <div className="noir-billboard-controls">
          <span>CAMPAIGN / 00{campaignIndex + 1}</span>
          <div><button type="button" aria-label="Previous campaign frame" onClick={() => setCampaignIndex((value) => (value + 2) % 3)}><ArrowLeft size={16}/></button><button type="button" aria-label="Next campaign frame" onClick={() => setCampaignIndex((value) => (value + 1) % 3)}><ArrowRight size={16}/></button></div>
        </div>
      </section>

      <section className="noir-social" id="journal">
        <div className="noir-social-head noir-reveal"><div><span>05 / THE VISUAL DIARY</span><h2>STYLE IS<br/><em>PERSONAL.</em></h2></div><p>Different people. Different routines. One shared point of view. A visual record of Twenty-Fourth in the world.</p></div>
        <div className="noir-social-layout">
          <div className="noir-social-grid">
            {campaignImages.map((image, index) => <button type="button" key={image} className={`noir-social-tile noir-social-tile-${index + 1}`} onClick={() => { setCampaignIndex(index % 3); scrollTo("lookbook"); }} aria-label={`Show campaign frame ${(index % 3) + 1} in the lookbook`}><img src={image} alt="" loading="lazy"/><span>24 / 00{index + 1}</span></button>)}
          </div>
          <div className="noir-social-note noir-reveal"><span>TWENTY—FOURTH®</span><b>24</b><p>ONE NAME.<br/>ONE PRIDE.<br/>ONE LEGACY.</p><small>PHILIPPINES / INDEPENDENT STREETWEAR</small></div>
        </div>
        <div className="noir-social-foot"><span>CAMPAIGN ARCHIVE / VOL. 001</span><span>IMAGE REFERENCES ARE EDITORIAL PLACEHOLDERS UNTIL OFFICIAL CAMPAIGN PHOTOGRAPHY IS ADDED.</span></div>
      </section>

      <section className="noir-values">
        <div className="noir-section-heading"><span>06 / THE 24 STANDARD</span><span>WHAT WE STAND FOR</span></div>
        <div className="noir-values-grid">
          <article className="noir-reveal"><span>01 / ORIGINALITY</span><h3>OWN YOUR<br/><em>IDENTITY.</em></h3><p>A point of view that feels personal. Not borrowed. Not made to blend in.</p></article>
          <article className="noir-reveal"><span>02 / CONSTRUCTION</span><h3>DETAILS<br/><em>MATTER.</em></h3><p>Fit, finish, and construction deserve the same attention as the graphic.</p></article>
          <article className="noir-reveal"><span>03 / COMMUNITY</span><h3>WORN<br/><em>YOUR WAY.</em></h3><p>The wearer gives each piece its character. Make the uniform your own.</p></article>
        </div>
      </section>

      <section className="noir-dispatch" id="dispatch">
        <div className="noir-dispatch-meta"><span>07 / THE DISPATCH</span><span>NEW RELEASES · CAMPAIGN NOTES · BRAND UPDATES</span></div>
        <div className="noir-dispatch-content">
          <div><p className="noir-kicker">STAY IN THE ROTATION</p><h2>THE NEXT<br/><em>CHAPTER.</em></h2></div>
          <div className="noir-dispatch-form-wrap"><p>Join the dispatch list for new releases, campaign notes, and updates from Twenty-Fourth.</p><form className="noir-dispatch-form" onSubmit={onSubscribe}><label className="noir-sr-only" htmlFor="noir-email">Email address</label><input id="noir-email" type="email" name="email" autoComplete="email" placeholder="YOUR EMAIL ADDRESS" value={email} onChange={(event) => setEmail(event.target.value)} required/><button type="submit" aria-label="Join dispatch list"><ArrowUpRight size={20}/></button></form><small>YOUR EMAIL IS SAVED TO THE DISPATCH LIST. EMAIL UPDATES BEGIN AT LAUNCH.</small></div>
        </div>
      </section>

      <section className="noir-faq" id="faq">
        <div className="noir-section-heading"><span>08 / THE DETAILS</span><span>GOOD TO KNOW</span></div>
        <div className="noir-faq-layout"><div><p className="noir-kicker">CLEAR FROM THE START</p><h2>THE<br/><em>DETAILS.</em></h2></div><div className="noir-faq-list">
          <details><summary>CAN I PAY DIRECTLY ON THE WEBSITE? <Plus size={16}/></summary><p>Online payment is not enabled yet. Order requests and payment arrangements are confirmed separately through the store team.</p></details>
          <details><summary>HOW DO I CHECK SIZE AVAILABILITY? <Plus size={16}/></summary><p>Open a product to review its available colors and sizes. Only variants with stock can be added to your bag.</p></details>
          <details><summary>WHEN WILL THE NEXT DROP BE RELEASED? <Plus size={16}/></summary><p>The next release date has not been announced. Join the dispatch list for updates when launch information is confirmed.</p></details>
          <details><summary>WHERE IS TWENTY—FOURTH BASED? <Plus size={16}/></summary><p>Twenty-Fourth is an independent clothing label from the Philippines.</p></details>
        </div></div>
      </section>

      <footer className="noir-footer">
        <div className="noir-footer-top"><div className="noir-footer-brand"><span>INDEPENDENT STREETWEAR / PH</span><a href="#campaign">TWENTY—<br/><em>FOURTH®</em></a><small>VINTAGE CHARACTER. MODERN IDENTITY.</small></div><div className="noir-footer-links"><div><b>EXPLORE</b><a href="#shop">SHOP THE DROP</a><a href="#drops">CAMPAIGN</a><a href="#lookbook">LOOKBOOK</a><a href="#journal">VISUAL DIARY</a></div><div><b>TWENTY—FOURTH</b><a href="#identity">OUR IDENTITY</a><a href="#dispatch">THE DISPATCH</a><a href="#faq">FAQ</a><a href="/account">ACCOUNT</a><button type="button" onClick={onBagOpen}>SHOPPING BAG</button></div></div></div>
        <div className="noir-footer-bottom"><span>© 2026 TWENTY—FOURTH®. ALL RIGHTS RESERVED.</span><span>ONE NAME · ONE PRIDE · ONE LEGACY.</span><a href="#campaign">BACK TO TOP ↑</a></div>
      </footer>

      {menuOpen && <div ref={menuRef} className="noir-menu" id="noir-navigation" role="dialog" aria-modal="true" aria-label="Main navigation"><button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={23}/></button><span>TWENTY—FOURTH® / NAVIGATION</span>{[["SHOP","shop"],["CAMPAIGN","drops"],["LOOKBOOK","lookbook"],["IDENTITY","identity"],["JOURNAL","journal"],["DISPATCH","dispatch"]].map(([label,id],index)=><button type="button" key={id} onClick={() => scrollTo(id)}><small>0{index+1}</small>{label}<ArrowUpRight size={20}/></button>)}<a href="/account">ACCOUNT <ArrowUpRight size={18}/></a></div>}
      <button type="button" className={`noir-menu-trigger ${scrolled ? "is-visible" : ""}`} onClick={() => setMenuOpen(true)} aria-label="Open navigation" aria-expanded={menuOpen} aria-controls="noir-navigation"><Menu size={18}/><span>MENU</span></button>
    </div>
  );
}
