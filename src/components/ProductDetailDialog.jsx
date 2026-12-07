import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Image as ImageIcon } from "lucide-react";

const money = (amount) => amount == null
  ? "PRICE TBA"
  : new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      maximumFractionDigits: 0
    }).format(amount);

const sizeOrder = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL", "4XL", "5XL", "OS", "ONE SIZE"];

function sortSizes(variants) {
  return [...variants].sort((a, b) => {
    const aSize = String(a.size || "").toUpperCase();
    const bSize = String(b.size || "").toUpperCase();
    const aRank = sizeOrder.indexOf(aSize);
    const bRank = sizeOrder.indexOf(bSize);
    if (aRank !== -1 && bRank !== -1) return aRank - bRank;
    if (aRank !== -1) return -1;
    if (bRank !== -1) return 1;
    return aSize.localeCompare(bSize);
  });
}

export default function ProductDetailDialog({ product, onClose, onAddToBag }) {
  const variants = product.variants || [];
  const colors = useMemo(
    () => [...new Set(variants.map((variant) => String(variant.color || "").trim() || "NOT SPECIFIED"))],
    [variants]
  );
  const [activeColor, setActiveColor] = useState(colors[0] || "");
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const colorVariants = sortSizes(variants.filter((variant) => (String(variant.color || "").trim() || "NOT SPECIFIED") === activeColor));
  const selectedVariant = colorVariants.find((variant) => variant.id === selectedVariantId) || null;
  const selectedPrice = selectedVariant
    ? (selectedVariant.price_override == null ? product.price : Number(selectedVariant.price_override))
    : product.price;
  const selectedStock = Number(selectedVariant?.stock_quantity ?? 0);
  const images = product.images?.length
    ? product.images
    : product.image
      ? [{ public_url: product.image, alt_text: product.name }]
      : [];
  const activeImage = images[activeImageIndex] || images[0] || null;
  const hasPrice = selectedPrice != null && Number.isFinite(Number(selectedPrice));
  const canAdd = Boolean(selectedVariant && selectedStock > 0 && hasPrice);

  const chooseColor = (color) => {
    setActiveColor(color);
    setSelectedVariantId("");
  };

  return (
    <div className="product-detail-layout">
      <div className="product-gallery">
        <div className="product-gallery-main">
          {activeImage ? (
            <img
              src={activeImage.public_url}
              alt={activeImage.alt_text || `${product.name} product view`}
              width="1000"
              height="1250"
              fetchPriority="high"
              decoding="async"
            />
          ) : (
            <div className="product-gallery-placeholder">
              <ImageIcon size={30} strokeWidth={1.2} />
              <span>PRODUCT PHOTOGRAPHY COMING SOON</span>
              <strong>TWENTY—FOURTH®</strong>
            </div>
          )}
          <span className="product-gallery-index">
            {images.length ? `${String(activeImageIndex + 1).padStart(2, "0")} / ${String(images.length).padStart(2, "0")}` : "PRODUCT / 001"}
          </span>
        </div>
        {images.length > 1 && (
          <div className="product-gallery-thumbs" aria-label="Product images">
            {images.map((image, index) => (
              <button
                type="button"
                key={image.id || image.public_url || index}
                className={activeImageIndex === index ? "product-gallery-thumb active" : "product-gallery-thumb"}
                onClick={() => setActiveImageIndex(index)}
                aria-label={`View product image ${index + 1}`}
                aria-pressed={activeImageIndex === index}
              >
                <img src={image.public_url} alt="" width="72" height="88" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="product-detail-content">
        <div className="product-detail-heading">
          <p className="eyebrow">{product.category} / {product.tag}</p>
          <h2 id="dialog-title">{product.name}</h2>
          <p className="product-detail-price">{money(selectedPrice)}</p>
        </div>

        {product.description && (
          <p className="product-detail-description">{product.description}</p>
        )}

        <div className="product-option-group">
          <div className="product-option-heading">
            <span>COLOR</span>
            <strong>{activeColor || "NOT SPECIFIED"}</strong>
          </div>
          {colors.length > 0 ? (
            <div className="product-color-options" role="group" aria-label="Choose a color">
              {colors.map((color) => (
                <button
                  type="button"
                  key={color}
                  className={activeColor === color ? "product-color-option active" : "product-color-option"}
                  onClick={() => chooseColor(color)}
                  aria-pressed={activeColor === color}
                >
                  {color}
                  {activeColor === color && <Check size={13} aria-hidden="true" />}
                </button>
              ))}
            </div>
          ) : (
            <p className="product-option-note">Color options have not been added for this piece yet.</p>
          )}
        </div>

        <div className="product-option-group">
          <div className="product-option-heading">
            <span>SELECT SIZE</span>
            {selectedVariant && (
              <strong>{selectedStock > 0 ? "AVAILABLE" : "SOLD OUT"}</strong>
            )}
          </div>
          {colorVariants.length > 0 ? (
            <div className="product-size-options" role="group" aria-label="Choose a size">
              {colorVariants.map((variant) => {
                const available = Number(variant.stock_quantity ?? 0) > 0;
                return (
                  <button
                    type="button"
                    key={variant.id}
                    className={selectedVariantId === variant.id ? "product-size-option active" : "product-size-option"}
                    onClick={() => setSelectedVariantId(variant.id)}
                    disabled={!available}
                    aria-pressed={selectedVariantId === variant.id}
                    aria-label={`${variant.size}, ${available ? "available" : "sold out"}`}
                  >
                    {variant.size}
                    {!available && <small className="product-size-soldout">SOLD OUT</small>}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="product-option-note">
              {variants.length ? "No sizes are listed for this color." : "Sizing options are being prepared for this piece."}
            </p>
          )}
          {!selectedVariant && colorVariants.length > 0 && (
            <p className="product-option-hint">Choose your size to continue.</p>
          )}
          {selectedVariant && selectedStock < 1 && (
            <p className="product-option-hint">This size is currently unavailable.</p>
          )}
        </div>

        <button
          type="button"
          className="button button-dark full-button premium-add-button"
          disabled={!canAdd}
          onClick={() => selectedVariant && onAddToBag(product, selectedVariant)}
        >
          {selectedVariant
            ? canAdd
              ? <>ADD TO BAG <span>{money(selectedPrice)}</span><ArrowUpRight size={16} /></>
              : hasPrice ? "SOLD OUT" : "PRICE NOT AVAILABLE"
            : colorVariants.length ? "SELECT A SIZE" : "SIZES NOT AVAILABLE"}
        </button>

        <p className="product-order-note">
          Order requests are submitted through your customer account. Shipping and payment arrangements are confirmed separately.
        </p>

        <div className="product-detail-disclosures">
          <details>
            <summary>SIZE GUIDE <span>＋</span></summary>
            <p>A measurement chart has not been added for this piece yet. Exact garment measurements will be shown here once they are confirmed.</p>
          </details>
          <details>
            <summary>ORDER & DELIVERY <span>＋</span></summary>
            <p>After you submit an order request, the store confirms availability, shipping arrangements, and payment details separately. Online payment is not collected at checkout yet.</p>
          </details>
        </div>
        <button type="button" className="product-continue-link" onClick={onClose}>CONTINUE EXPLORING THE COLLECTION</button>
      </div>
    </div>
  );
}
