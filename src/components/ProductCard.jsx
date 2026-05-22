import React from "react";
import { useNavigate } from "react-router-dom";
import { Star } from "lucide-react";

export default function ProductCard({ product }) {
  const navigate = useNavigate();

  const formattedPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(price);
  };

  const discountedPrice = product.price * (1 - product.discountPercentage / 100);

  return (
    <div 
      className="product-card animate-fade-in"
      onClick={() => navigate(`/product/${product._id}`)}
    >
      <div className="product-img-wrapper">
        <img 
          src={product.thumbnail} 
          alt={product.title} 
          className="product-img" 
          loading="lazy"
        />
      </div>
      
      <div className="product-info">
        <span className="product-brand">{product.brand}</span>
        <h3 className="product-title" title={product.title}>{product.title}</h3>
        
        {/* Rating Row */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", margin: "4px 0" }}>
          <div className="rating-badge">
            <span>{product.rating || 4.5}</span>
            <Star size={11} fill="white" stroke="none" />
          </div>
          <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>
            ({product.numReviews || 1})
          </span>
        </div>

        {/* Pricing Row */}
        <div className="price-row">
          <span className="curr-price">{formattedPrice(discountedPrice)}</span>
          {product.discountPercentage > 0 && (
            <>
              <span className="prev-price">{formattedPrice(product.price)}</span>
              <span className="discount-tag">{product.discountPercentage}% off</span>
            </>
          )}
        </div>

        <span style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: "500", marginTop: "4px" }}>
          Free delivery
        </span>
      </div>
    </div>
  );
}
