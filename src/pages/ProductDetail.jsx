import React, { useContext, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { ShoppingCart, Zap, Star, ShieldAlert, Tag, Calendar, User, CornerDownRight } from "lucide-react";

export default function ProductDetail() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { products, addToCart, user, setShowAuthModal, triggerToast, setProducts, token, isBackendOnline } = useContext(AppContext);

  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState("");
  
  // Review submission state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  // Retrieve current product
  useEffect(() => {
    const item = products.find((p) => p._id === productId);
    if (item) {
      setProduct(item);
      setActiveImage(item.images?.[0] || item.thumbnail);
    }
  }, [productId, products]);

  if (!product) {
    return (
      <div className="container" style={{ padding: "80px 0", textAlign: "center" }}>
        <ShieldAlert size={64} color="var(--danger)" style={{ marginBottom: "16px" }} />
        <h2>Product Not Found</h2>
        <p style={{ color: "var(--text-muted)", margin: "8px 0 24px 0" }}>
          The product you are trying to view does not exist or has been removed.
        </p>
        <button className="view-all-btn" onClick={() => navigate("/")}>
          Return Home
        </button>
      </div>
    );
  }

  const formattedPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(price);
  };

  const discountedPrice = product.price * (1 - product.discountPercentage / 100);

  const handleAddToCartClick = () => {
    addToCart(product, 1);
    navigate("/cart");
  };

  const handleBuyNowClick = () => {
    addToCart(product, 1);
    navigate("/checkout");
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      triggerToast("Review comment cannot be empty", "danger");
      return;
    }

    if (isBackendOnline && token && user) {
      try {
        const res = await fetch(`http://localhost:8000/api/v1/products/${productId}/reviews`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({ rating: Number(reviewRating), comment: reviewComment })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          const updatedProduct = data.data;
          setProducts((prevProducts) =>
            prevProducts.map((p) => (p._id === productId ? updatedProduct : p))
          );
          setProduct(updatedProduct);
          setReviewComment("");
          setReviewRating(5);
          triggerToast("Thank you for your valuable feedback!", "success");
          return;
        } else {
          throw new Error(data.message || "Failed to submit review");
        }
      } catch (err) {
        triggerToast(err.message, "danger");
        console.error(err);
        return;
      }
    }

    // Local simulation fallback
    const newReview = {
      _id: "r_" + Date.now(),
      username: user ? user.username : "Anonymous",
      rating: Number(reviewRating),
      comment: reviewComment,
      createdAt: new Date().toISOString()
    };

    const updatedReviews = [...(product.reviews || []), newReview];
    const avgRating = Number(
      (updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length).toFixed(1)
    );

    const updatedProduct = {
      ...product,
      reviews: updatedReviews,
      rating: avgRating,
      numReviews: updatedReviews.length
    };

    setProducts((prevProducts) =>
      prevProducts.map((p) => (p._id === product._id ? updatedProduct : p))
    );

    setProduct(updatedProduct);
    setReviewComment("");
    setReviewRating(5);
    triggerToast("Thank you for your valuable feedback!", "success");
  };

  return (
    <div className="container">
      <div className="product-detail-page animate-fade-in">
        
        {/* Left Side: Thumbnail Slider & Showcase Controls */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div className="gallery-section">
            
            {/* Thumbnails */}
            <div className="thumbnail-list">
              {(product.images && product.images.length > 0 ? product.images : [product.thumbnail]).map((img, idx) => (
                <div 
                  key={idx} 
                  className={`thumbnail-item ${img === activeImage ? "active" : ""}`}
                  onClick={() => setActiveImage(img)}
                >
                  <img src={img} alt="Thumbnail" className="thumbnail-img" />
                </div>
              ))}
            </div>

            {/* Main Showcase */}
            <div className="main-image-container">
              <img src={activeImage} alt={product.title} className="main-image" />
            </div>

          </div>

          {/* Large Action Buttons */}
          <div className="action-buttons">
            <button className="action-btn add-cart-btn" onClick={handleAddToCartClick}>
              <ShoppingCart size={18} />
              ADD TO CART
            </button>
            <button className="action-btn buy-now-btn" onClick={handleBuyNowClick}>
              <Zap size={18} fill="white" />
              BUY NOW
            </button>
          </div>
        </div>

        {/* Right Side: Product Details info */}
        <div className="info-section">
          
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <span className="product-brand" style={{ fontSize: "14px" }}>{product.brand}</span>
            <h1 className="info-title">{product.title}</h1>
          </div>

          {/* Rating Summary Banner */}
          <div className="info-rating-row">
            <div className="rating-badge" style={{ padding: "4px 8px", fontSize: "14px" }}>
              <span>{product.rating}</span>
              <Star size={12} fill="white" stroke="none" />
            </div>
            <span className="reviews-count">
              {product.numReviews || 0} Ratings & {product.reviews?.length || 0} Reviews
            </span>
          </div>

          {/* Price details */}
          <div className="info-price-card">
            <div style={{ display: "flex", alignItems: "baseline", gap: "12px" }}>
              <span className="discounted-price-label">{formattedPrice(discountedPrice)}</span>
              {product.discountPercentage > 0 && (
                <>
                  <span className="prev-price" style={{ fontSize: "16px" }}>
                    {formattedPrice(product.price)}
                  </span>
                  <span className="discount-tag" style={{ fontSize: "16px" }}>
                    {product.discountPercentage}% off
                  </span>
                </>
              )}
            </div>
            
            <p style={{ color: "var(--success)", fontSize: "12px", fontWeight: "700", marginTop: "4px" }}>
              In Stock: {product.stock} units available
            </p>
          </div>

          {/* Offers Panel */}
          <div>
            <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "8px" }}>Available Offers</h3>
            <div className="offer-ribbon">
              <div className="offer-item">
                <Tag size={16} className="offer-icon" />
                <span className="offer-text">
                  <span style={{ fontWeight: "700" }}>Bank Offer</span> 5% Unlimited Cashback on Shopmi Axis Bank Credit Card. <span style={{ color: "var(--primary)" }}>T&C</span>
                </span>
              </div>
              <div className="offer-item">
                <Tag size={16} className="offer-icon" />
                <span className="offer-text">
                  <span style={{ fontWeight: "700" }}>Special Price</span> Get extra 10% off (price inclusive of cashback coupon discounts). <span style={{ color: "var(--primary)" }}>T&C</span>
                </span>
              </div>
              <div className="offer-item">
                <Tag size={16} className="offer-icon" />
                <span className="offer-text">
                  <span style={{ fontWeight: "700" }}>Partner Offer</span> Sign up for Shopmi Pay Later and get Shopmi Gift Card worth ₹100.
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "8px" }}>Product Description</h3>
            <p style={{ fontSize: "14px", lineHeight: "1.6", color: "var(--text-dark)" }}>{product.description}</p>
          </div>

          {/* Technical Specifications */}
          <div>
            <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "8px" }}>Specifications</h3>
            <table className="specifications-table">
              <tbody>
                <tr>
                  <td className="spec_key spec-key">Brand</td>
                  <td className="spec_val spec-val">{product.brand}</td>
                </tr>
                <tr>
                  <td className="spec_key spec-key">Category</td>
                  <td className="spec_val spec-val" style={{ textTransform: "capitalize" }}>{product.category}</td>
                </tr>
                <tr>
                  <td className="spec_key spec-key">Stock Availability</td>
                  <td className="spec_val spec-val">{product.stock > 0 ? `${product.stock} Units` : "Out of Stock"}</td>
                </tr>
                <tr>
                  <td className="spec_key spec-key">Warranty</td>
                  <td className="spec_val spec-val">1 Year Brand Warranty</td>
                </tr>
                <tr>
                  <td className="spec_key spec-key">Delivery Service</td>
                  <td className="spec_val spec-val" style={{ color: "var(--success)" }}>Eligible for Free Standard Delivery</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Reviews and Ratings Section */}
          <div className="reviews-section">
            <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "20px" }}>Ratings & Reviews</h2>

            {/* Review Submission Area */}
            <div className="review-form-box">
              <h3 style={{ fontSize: "15px", fontWeight: "700", marginBottom: "12px" }}>Rate this product</h3>
              {user ? (
                <form onSubmit={handleReviewSubmit}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                    <span style={{ fontSize: "14px", fontWeight: "600" }}>Select Star Rating:</span>
                    <select
                      className="rating-select"
                      value={reviewRating}
                      onChange={(e) => setReviewRating(e.target.value)}
                    >
                      <option value="5">5 ★ (Excellent)</option>
                      <option value="4">4 ★ (Very Good)</option>
                      <option value="3">3 ★ (Good)</option>
                      <option value="2">2 ★ (Fair)</option>
                      <option value="1">1 ★ (Poor)</option>
                    </select>
                  </div>
                  <textarea
                    placeholder="Write your detailed product experience here..."
                    className="review-input"
                    rows="3"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    required
                  ></textarea>
                  <button type="submit" className="view-all-btn" style={{ marginTop: "12px", float: "right" }}>
                    SUBMIT REVIEW
                  </button>
                  <div style={{ clear: "both" }}></div>
                </form>
              ) : (
                <div style={{ textAlign: "center", padding: "10px 0" }}>
                  <p style={{ fontSize: "14px", color: "var(--text-muted)", marginBottom: "8px" }}>
                    You must be logged in to leave reviews and star ratings.
                  </p>
                  <button
                    className="view-all-btn"
                    onClick={() => setShowAuthModal(true)}
                  >
                    Log In to Review
                  </button>
                </div>
              )}
            </div>

            {/* Existing Reviews List */}
            <div style={{ display: "flex", flexDirection: "column" }}>
              {product.reviews && product.reviews.length > 0 ? (
                product.reviews.map((rev, idx) => (
                  <div key={idx} className="review-card">
                    <div className="review-user-row">
                      <div className="rating-badge" style={{ fontSize: "11px", padding: "1px 5px" }}>
                        <span>{rev.rating}</span>
                        <Star size={9} fill="white" stroke="none" />
                      </div>
                      <span className="review-user">{rev.username}</span>
                      <span style={{ color: "var(--success)", display: "flex", alignItems: "center", gap: "2px", fontSize: "11px", marginLeft: "auto", fontWeight: "600" }}>
                        <CornerDownRight size={10} /> Certified Buyer
                      </span>
                    </div>
                    <p style={{ color: "var(--text-dark)", marginTop: "4px" }}>{rev.comment}</p>
                    <span className="review-date">
                      <Calendar size={11} style={{ display: "inline", marginRight: "4px", verticalAlign: "middle" }} />
                      {new Date(rev.createdAt || Date.now()).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "short",
                        day: "numeric"
                      })}
                    </span>
                  </div>
                ))
              ) : (
                <p style={{ fontSize: "14px", color: "var(--text-muted)", padding: "20px 0", textAlign: "center" }}>
                  No reviews left yet for this product. Be the first to review it!
                </p>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
