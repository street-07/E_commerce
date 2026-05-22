import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { CheckCircle2, ShieldCheck, CreditCard, Landmark, QrCode, Coins, Loader2, ArrowRight } from "lucide-react";

export default function Checkout() {
  const {
    user,
    cart,
    addresses,
    addAddress,
    placeOrder,
    setShowAuthModal,
    triggerToast
  } = useContext(AppContext);

  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(2); // Step 1 is Login, defaults to Step 2 (Addresses) if logged in
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?._id || "");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  
  // Payment simulations
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [successOrder, setSuccessOrder] = useState(null);

  // Address form states
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPincode, setAddrPincode] = useState("");
  const [addrLocality, setAddrLocality] = useState("");

  const formattedPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(price);
  };

  const calculatePrices = () => {
    let itemsPrice = 0;
    cart.forEach(item => {
      const discPrice = item.product.price * (1 - item.product.discountPercentage / 100);
      itemsPrice += (discPrice * item.quantity);
    });
    // Standard mock GST 18%
    const taxPrice = Math.round(itemsPrice * 0.18);
    const shippingPrice = itemsPrice > 500 ? 0 : 40;
    const totalPrice = itemsPrice + taxPrice + shippingPrice;

    return { itemsPrice, taxPrice, shippingPrice, totalPrice };
  };

  const { itemsPrice, taxPrice, shippingPrice, totalPrice } = calculatePrices();

  // If not logged in, block page
  if (!user) {
    return (
      <div className="container" style={{ padding: "80px 0" }}>
        <div style={{ backgroundColor: "white", padding: "48px", borderRadius: "4px", boxShadow: "var(--shadow)", textAlign: "center" }}>
          <h2>Checkout Requires Login</h2>
          <p style={{ color: "var(--text-muted)", margin: "8px 0 24px 0" }}>
            Please log in to your account to review your cart items and complete the transaction.
          </p>
          <button 
            className="checkout-trigger-btn"
            onClick={() => setShowAuthModal(true)}
            style={{ backgroundColor: "var(--primary)" }}
          >
            Log In Now
          </button>
        </div>
      </div>
    );
  }

  // If cart is empty and order is not placed
  if (cart.length === 0 && !successOrder) {
    return (
      <div className="container" style={{ padding: "80px 0", textAlign: "center" }}>
        <h2>Your Cart is Empty</h2>
        <p style={{ color: "var(--text-muted)", margin: "8px 0 24px 0" }}>
          Add products to your cart before proceeding to the checkout.
        </p>
        <button className="view-all-btn" onClick={() => navigate("/")}>
          Return Home
        </button>
      </div>
    );
  }

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!addrName || !addrPhone || !addrStreet || !addrCity || !addrState || !addrPincode) {
      triggerToast("Please fill in all required address fields", "danger");
      return;
    }

    const newAddr = {
      name: addrName,
      phone: addrPhone,
      street: addrStreet,
      city: addrCity,
      state: addrState,
      pincode: addrPincode,
      locality: addrLocality,
      isDefault: addresses.length === 0
    };

    addAddress(newAddr);
    setShowAddressForm(false);
    
    // Auto select new address
    setSelectedAddressId(newAddr._id || "a_" + Date.now());

    // Reset fields
    setAddrName("");
    setAddrPhone("");
    setAddrStreet("");
    setAddrCity("");
    setAddrState("");
    setAddrPincode("");
    setAddrLocality("");
  };

  const handleConfirmAddress = () => {
    if (!selectedAddressId) {
      triggerToast("Please select a delivery address", "danger");
      return;
    }
    setActiveStep(3);
  };

  const handlePlaceOrder = async () => {
    const selectedAddress = addresses.find(a => a._id === selectedAddressId) || addresses[0];
    
    if (!selectedAddress) {
      triggerToast("Please select a shipping address", "danger");
      return;
    }

    const orderItems = cart.map(item => ({
      product: item.product._id,
      title: item.product.title,
      quantity: item.quantity,
      price: Math.round(item.product.price * (1 - item.product.discountPercentage / 100)),
      thumbnail: item.product.thumbnail
    }));

    const orderData = {
      orderItems,
      shippingAddress: {
        name: selectedAddress.name,
        phone: selectedAddress.phone,
        street: selectedAddress.street,
        city: selectedAddress.city,
        state: selectedAddress.state,
        pincode: selectedAddress.pincode
      },
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice
    };

    if (paymentMethod === "COD") {
      const placed = await placeOrder(orderData);
      if (placed) {
        setSuccessOrder(placed);
      }
    } else {
      // Simulate credit card or UPI processing loader
      setIsProcessingPayment(true);
      setTimeout(async () => {
        setIsProcessingPayment(false);
        const placed = await placeOrder(orderData);
        if (placed) {
          setSuccessOrder(placed);
        }
      }, 2000);
    }
  };

  // If order was placed successfully, render confirmation screen
  if (successOrder) {
    return (
      <div className="container">
        <div className="order-success-screen animate-fade-in">
          <div className="success-icon-circle">
            <CheckCircle2 size={48} strokeWidth={2.5} />
          </div>
          <h1 style={{ fontSize: "28px", fontWeight: "700" }}>Order Placed Successfully!</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "15px", lineHeight: "1.6" }}>
            Thank you for shopping with us! Your order has been registered under ID: 
            <span style={{ color: "var(--text-dark)", fontWeight: "700" }}> #{successOrder._id}</span>.
            We will dispatch your items shortly. A confirmation invoice has been sent to your email.
          </p>

          <div 
            style={{ 
              display: "flex", 
              gap: "16px", 
              marginTop: "24px", 
              justifyContent: "center",
              flexWrap: "wrap"
            }}
          >
            <button 
              className="checkout-trigger-btn"
              onClick={() => navigate("/profile?tab=orders")}
              style={{ backgroundColor: "var(--primary)", display: "flex", alignItems: "center", gap: "8px" }}
            >
              Track Order Status
              <ArrowRight size={16} />
            </button>
            <button 
              className="view-all-btn"
              onClick={() => navigate("/")}
              style={{ height: "48px", fontWeight: "700", border: "1px solid var(--border-dark)", backgroundColor: "white", color: "var(--text-dark)" }}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="cart-page-layout animate-fade-in">
        
        {/* Left Side: Checkout Accordion Steps */}
        <div className="checkout-steps-container">
          
          {/* Step 1: User details */}
          <div className="checkout-step">
            <div className="step-header" style={{ cursor: "default" }}>
              <span className="step-num">1</span>
              <span className="step-title">Login Details</span>
              <span style={{ marginLeft: "auto", fontWeight: "600", fontSize: "13px" }}>
                {user.fullname} ({user.email})
              </span>
            </div>
          </div>

          {/* Step 2: Shipping Addresses */}
          <div className={`checkout-step ${activeStep === 2 ? "active" : ""}`}>
            <div className="step-header" onClick={() => setActiveStep(2)}>
              <span className="step-num">2</span>
              <span className="step-title">Delivery Address</span>
            </div>
            
            <div className="step-content">
              <div className="checkout-address-list">
                {addresses.map((addr) => (
                  <div
                    key={addr._id}
                    className={`checkout-address-item ${selectedAddressId === addr._id ? "selected" : ""}`}
                    onClick={() => setSelectedAddressId(addr._id)}
                  >
                    <input
                      type="radio"
                      name="delivery-addr"
                      checked={selectedAddressId === addr._id}
                      onChange={() => setSelectedAddressId(addr._id)}
                    />
                    <div>
                      <span style={{ fontWeight: "700", fontSize: "14px" }}>{addr.name}</span>
                      <span style={{ fontSize: "12px", background: "#f0f0f0", padding: "2px 6px", borderRadius: "2px", marginLeft: "8px", fontWeight: "600" }}>
                        Home
                      </span>
                      <p style={{ fontSize: "13px", marginTop: "4px" }}>
                        {addr.street}, {addr.locality && `${addr.locality}, `}{addr.city}, {addr.state} - <span style={{ fontWeight: "700" }}>{addr.pincode}</span>
                      </p>
                      <p style={{ fontSize: "13px", fontWeight: "600", marginTop: "4px" }}>Phone: {addr.phone}</p>
                      
                      {selectedAddressId === addr._id && (
                        <button 
                          className="checkout-trigger-btn"
                          onClick={handleConfirmAddress}
                          style={{ padding: "8px 24px", fontSize: "13px", marginTop: "12px" }}
                        >
                          DELIVER HERE
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {!showAddressForm ? (
                <button 
                  className="view-all-btn"
                  onClick={() => setShowAddressForm(true)}
                  style={{ marginTop: "16px", border: "1px solid var(--border-dark)", backgroundColor: "white", color: "var(--primary)" }}
                >
                  + Add New Delivery Address
                </button>
              ) : (
                <form className="address-form-box" onSubmit={handleSaveAddress}>
                  <div className="form-input-container">
                    <span className="form-input-label">Full Name *</span>
                    <input
                      type="text"
                      className="address-text-input"
                      value={addrName}
                      onChange={(e) => setAddrName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-input-container">
                    <span className="form-input-label">Phone Number *</span>
                    <input
                      type="text"
                      className="address-text-input"
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-input-container" style={{ gridColumn: "span 2" }}>
                    <span className="form-input-label">Address Lines (House No, Street, Road) *</span>
                    <input
                      type="text"
                      className="address-text-input"
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-input-container">
                    <span className="form-input-label">City *</span>
                    <input
                      type="text"
                      className="address-text-input"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-input-container">
                    <span className="form-input-label">State *</span>
                    <input
                      type="text"
                      className="address-text-input"
                      value={addrState}
                      onChange={(e) => setAddrState(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-input-container">
                    <span className="form-input-label">Pin Code *</span>
                    <input
                      type="text"
                      className="address-text-input"
                      value={addrPincode}
                      onChange={(e) => setAddrPincode(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-input-container">
                    <span className="form-input-label">Landmark / Locality (Optional)</span>
                    <input
                      type="text"
                      className="address-text-input"
                      value={addrLocality}
                      onChange={(e) => setAddrLocality(e.target.value)}
                    />
                  </div>

                  <div style={{ gridColumn: "span 2", display: "flex", gap: "12px", marginTop: "12px" }}>
                    <button type="submit" className="view-all-btn">
                      SAVE AND CHOOSE
                    </button>
                    <button 
                      type="button" 
                      className="view-all-btn"
                      onClick={() => setShowAddressForm(false)}
                      style={{ border: "1px solid var(--border-dark)", backgroundColor: "white", color: "var(--text-dark)" }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Step 3: Payment Options */}
          <div className={`checkout-step ${activeStep === 3 ? "active" : ""}`}>
            <div className="step-header" onClick={() => selectedAddressId && setActiveStep(3)}>
              <span className="step-num">3</span>
              <span className="step-title">Payment Options</span>
            </div>

            <div className="step-content">
              <div className="payment-methods-grid">
                
                {/* Cash on delivery */}
                <div 
                  className={`payment-method-item ${paymentMethod === "COD" ? "selected" : ""}`}
                  onClick={() => setPaymentMethod("COD")}
                >
                  <input
                    type="radio"
                    name="pay-method"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                  />
                  <Coins size={20} color="var(--primary)" />
                  <div>
                    <span style={{ fontWeight: "700", fontSize: "14px" }}>Cash On Delivery (COD)</span>
                    <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>Pay inside your hand on package delivery.</p>
                  </div>
                </div>

                {/* Scan UPI qr */}
                <div 
                  className={`payment-method-item ${paymentMethod === "UPI" ? "selected" : ""}`}
                  onClick={() => setPaymentMethod("UPI")}
                >
                  <input
                    type="radio"
                    name="pay-method"
                    checked={paymentMethod === "UPI"}
                    onChange={() => setPaymentMethod("UPI")}
                  />
                  <QrCode size={20} color="var(--primary)" />
                  <div>
                    <span style={{ fontWeight: "700", fontSize: "14px" }}>Scan BHIM UPI QR Code</span>
                    <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>Generate standard UPI scan code immediately.</p>
                  </div>
                </div>

                {paymentMethod === "UPI" && (
                  <div className="qr-scanner-box animate-fade-in">
                    <span style={{ fontWeight: "700", fontSize: "13px" }}>Simulated UPI QR Scan Code</span>
                    <img 
                      src="https://res.cloudinary.com/mock-cloud/image/upload/v1/checkout/qr_code.png" 
                      alt="UPI QR Code" 
                      style={{ width: "160px", height: "160px", background: "white", padding: "8px", border: "1px solid var(--border-dark)" }}
                      onError={(e) => {
                        // Fallback placeholder QR Code
                        e.target.src = "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=shopmi@paytm&pn=Shopmi%20Payments&am=" + totalPrice;
                      }}
                    />
                    <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Scan QR Code with GPay, PhonePe, Paytm or BHIM</span>
                  </div>
                )}

                {/* Card payment */}
                <div 
                  className={`payment-method-item ${paymentMethod === "CARD" ? "selected" : ""}`}
                  onClick={() => setPaymentMethod("CARD")}
                >
                  <input
                    type="radio"
                    name="pay-method"
                    checked={paymentMethod === "CARD"}
                    onChange={() => setPaymentMethod("CARD")}
                  />
                  <CreditCard size={20} color="var(--primary)" />
                  <div>
                    <span style={{ fontWeight: "700", fontSize: "14px" }}>Credit / Debit Card</span>
                    <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>Secure checkout processing using Card assets.</p>
                  </div>
                </div>

                {paymentMethod === "CARD" && (
                  <div className="payment-card-inputs animate-fade-in">
                    <div className="form-input-container">
                      <span className="form-input-label">Card Number</span>
                      <input type="text" placeholder="1111-2222-3333-4444" className="address-text-input" maxLength={19} />
                    </div>
                    <div className="form-input-container">
                      <span className="form-input-label">Expiry (MM/YY)</span>
                      <input type="text" placeholder="12/28" className="address-text-input" maxLength={5} />
                    </div>
                    <div className="form-input-container">
                      <span className="form-input-label">CVV</span>
                      <input type="password" placeholder="***" className="address-text-input" maxLength={3} />
                    </div>
                  </div>
                )}

              </div>

              {/* Order Submit */}
              <div style={{ marginTop: "24px", display: "flex", justifyContent: "flex-end" }}>
                <button 
                  className="checkout-trigger-btn"
                  onClick={handlePlaceOrder}
                  disabled={isProcessingPayment}
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  {isProcessingPayment && <Loader2 className="animate-spin" size={16} />}
                  {paymentMethod === "COD" ? "CONFIRM COD ORDER" : "SECURE PAY & ORDER"}
                </button>
              </div>

            </div>
          </div>

        </div>

        {/* Right Side: Total prices details */}
        <div className="price-details-panel">
          <div className="panel-title">Price Details</div>
          
          <div className="price-breakdown">
            <div className="breakdown-row">
              <span>Price ({cart.length} item{cart.length > 1 ? "s" : ""})</span>
              <span>{formattedPrice(itemsPrice)}</span>
            </div>
            
            <div className="breakdown-row">
              <span>Mock GST Tax (18%)</span>
              <span>{formattedPrice(taxPrice)}</span>
            </div>
            
            <div className="breakdown-row">
              <span>Delivery Charges</span>
              <span style={{ color: shippingPrice === 0 ? "var(--success)" : "var(--text-dark)" }}>
                {shippingPrice === 0 ? "FREE" : formattedPrice(shippingPrice)}
              </span>
            </div>

            <div className="breakdown-row total-amount">
              <span>Total Amount</span>
              <span>{formattedPrice(totalPrice)}</span>
            </div>
          </div>

          <div className="saving-banner" style={{ background: "#f5f9ff", color: "var(--primary)", border: "1px dashed var(--primary)" }}>
            <ShieldCheck size={16} style={{ display: "inline", verticalAlign: "middle", marginRight: "6px" }} />
            Safe and Secure Payments. Simulated Sandbox.
          </div>
        </div>

      </div>
    </div>
  );
}
