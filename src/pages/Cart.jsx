import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { ShoppingBag, Trash2, Plus, Minus, ArrowLeft } from "lucide-react";

export default function Cart() {
  const { cart, updateCartQty, removeFromCart, triggerToast } = useContext(AppContext);
  const navigate = useNavigate();

  const formattedPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(price);
  };

  const calculatePrices = () => {
    let originalTotal = 0;
    let discountedTotal = 0;

    cart.forEach((item) => {
      const original = item.product.price * item.quantity;
      const discountVal = original * (item.product.discountPercentage / 100);
      originalTotal += original;
      discountedTotal += (original - discountVal);
    });

    const totalSavings = originalTotal - discountedTotal;
    // Standard Shopmi rule: free shipping above ₹500
    const shippingPrice = discountedTotal > 500 || discountedTotal === 0 ? 0 : 40;
    const finalTotal = discountedTotal + shippingPrice;

    return {
      originalTotal,
      discountedTotal,
      totalSavings,
      shippingPrice,
      finalTotal
    };
  };

  const { originalTotal, discountedTotal, totalSavings, shippingPrice, finalTotal } = calculatePrices();

  if (cart.length === 0) {
    return (
      <div className="container" style={{ padding: "80px 0" }}>
        <div 
          style={{
            backgroundColor: "white",
            padding: "48px",
            textAlign: "center",
            boxShadow: "var(--shadow)",
            borderRadius: "4px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px"
          }}
        >
          <div 
            style={{
              width: "100px",
              height: "100px",
              borderRadius: "50%",
              backgroundColor: "#f0f5ff",
              color: "var(--primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <ShoppingBag size={48} />
          </div>
          <h2 style={{ fontWeight: "700" }}>Your cart is empty!</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
            Add items to it now to explore great deals and superfast delivery.
          </p>
          <button 
            className="checkout-trigger-btn"
            onClick={() => navigate("/products")}
            style={{ backgroundColor: "var(--primary)", marginTop: "12px", display: "flex", alignItems: "center", gap: "8px" }}
          >
            <ArrowLeft size={16} />
            Shop Now
          </button>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = () => {
    navigate("/checkout");
  };

  return (
    <div className="container">
      <div className="cart-page-layout animate-fade-in">
        
        {/* Left Side: Items List Panel */}
        <div className="cart-items-panel">
          <div className="cart-header">
            <span>My Cart ({cart.length} Item{cart.length > 1 ? "s" : ""})</span>
          </div>

          {cart.map((item) => {
            const product = item.product;
            const singleDiscPrice = product.price * (1 - product.discountPercentage / 100);
            return (
              <div key={product._id} className="cart-item-card">
                
                {/* Product Image */}
                <div className="cart-item-img-box">
                  <img src={product.thumbnail} alt={product.title} className="cart-item-img" />
                </div>

                {/* Info & Quantity controls */}
                <div className="cart-item-details">
                  <h3 className="cart-item-title">
                    <Link to={`/product/${product._id}`} style={{ hover: "color: var(--primary)" }}>
                      {product.title}
                    </Link>
                  </h3>
                  
                  <span style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: "600" }}>
                    Brand: {product.brand}
                  </span>

                  {/* Pricing row */}
                  <div className="price-row" style={{ marginTop: "4px" }}>
                    <span className="curr-price" style={{ fontSize: "18px" }}>
                      {formattedPrice(singleDiscPrice * item.quantity)}
                    </span>
                    {product.discountPercentage > 0 && (
                      <>
                        <span className="prev-price" style={{ fontSize: "13px" }}>
                          {formattedPrice(product.price * item.quantity)}
                        </span>
                        <span className="discount-tag" style={{ fontSize: "13px" }}>
                          {product.discountPercentage}% Off
                        </span>
                      </>
                    )}
                  </div>

                  {/* Quantity modifiers & Delete button */}
                  <div className="qty-control-row">
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <button 
                        className="qty-btn"
                        onClick={() => updateCartQty(product._id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="qty-val">{item.quantity}</span>
                      <button 
                        className="qty-btn"
                        onClick={() => updateCartQty(product._id, item.quantity + 1)}
                        disabled={item.quantity >= product.stock}
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <button 
                      className="remove-item-btn"
                      onClick={() => removeFromCart(product._id)}
                      style={{ display: "flex", alignItems: "center", gap: "4px" }}
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>

                </div>

              </div>
            );
          })}

          {/* Cart Footer Checkout Actions */}
          <div className="cart-footer">
            <button className="checkout-trigger-btn" onClick={handlePlaceOrder}>
              PLACE ORDER
            </button>
          </div>

        </div>

        {/* Right Side: Price Details Panel */}
        <div className="price-details-panel">
          <div className="panel-title">Price Details</div>
          
          <div className="price-breakdown">
            <div className="breakdown-row">
              <span>Price ({cart.length} item{cart.length > 1 ? "s" : ""})</span>
              <span>{formattedPrice(originalTotal)}</span>
            </div>
            
            {totalSavings > 0 && (
              <div className="breakdown-row" style={{ color: "var(--success)" }}>
                <span>Discount</span>
                <span>-{formattedPrice(totalSavings)}</span>
              </div>
            )}
            
            <div className="breakdown-row">
              <span>Delivery Charges</span>
              <span style={{ color: shippingPrice === 0 ? "var(--success)" : "var(--text-dark)" }}>
                {shippingPrice === 0 ? "FREE" : formattedPrice(shippingPrice)}
              </span>
            </div>

            <div className="breakdown-row total-amount">
              <span>Total Amount</span>
              <span>{formattedPrice(finalTotal)}</span>
            </div>
          </div>

          {totalSavings > 0 && (
            <div className="saving-banner">
              You will save {formattedPrice(totalSavings)} on this order!
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
