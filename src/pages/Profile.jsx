import React, { useContext, useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { User, MapPin, Package, LogOut, ShieldCheck, Mail, Calendar, CircleDot } from "lucide-react";

export default function Profile() {
  const {
    user,
    addresses,
    deleteAddress,
    addAddress,
    updateAddress,
    orders,
    logout,
    triggerToast,
    setShowAuthModal
  } = useContext(AppContext);

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get("tab") || "profile"; // profile, addresses, orders

  // Form states for profile update
  const [profileName, setProfileName] = useState(user?.fullname || "");
  const [profileEmail, setProfileEmail] = useState(user?.email || "");

  // Form states for address edit/add
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  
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

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    if (!profileName || !profileEmail) {
      triggerToast("Name and email are required", "danger");
      return;
    }
    user.fullname = profileName;
    user.email = profileEmail;
    localStorage.setItem("shopmi_user", JSON.stringify(user));
    triggerToast("Profile updated successfully!");
  };

  const handleEditAddressClick = (addr) => {
    setEditingAddressId(addr._id);
    setAddrName(addr.name);
    setAddrPhone(addr.phone);
    setAddrStreet(addr.street);
    setAddrCity(addr.city);
    setAddrState(addr.state);
    setAddrPincode(addr.pincode);
    setAddrLocality(addr.locality || "");
    setShowAddressForm(true);
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!addrName || !addrPhone || !addrStreet || !addrCity || !addrState || !addrPincode) {
      triggerToast("Please fill in all required address fields", "danger");
      return;
    }

    const addrData = {
      name: addrName,
      phone: addrPhone,
      street: addrStreet,
      city: addrCity,
      state: addrState,
      pincode: addrPincode,
      locality: addrLocality
    };

    if (editingAddressId) {
      updateAddress(editingAddressId, addrData);
    } else {
      addAddress({ ...addrData, isDefault: addresses.length === 0 });
    }

    // Reset Form
    setShowAddressForm(false);
    setEditingAddressId(null);
    
    setAddrName("");
    setAddrPhone("");
    setAddrStreet("");
    setAddrCity("");
    setAddrState("");
    setAddrPincode("");
    setAddrLocality("");
  };

  // Switch tabs in searchParams
  const setTab = (tabName) => {
    setSearchParams({ tab: tabName });
    setShowAddressForm(false);
    setEditingAddressId(null);
  };

  if (!user) {
    return (
      <div className="container" style={{ padding: "80px 0", textAlign: "center" }}>
        <h2>Access Denied</h2>
        <p style={{ color: "var(--text-muted)", margin: "8px 0 24px 0" }}>
          You must be logged in to view your profile dashboard and order history.
        </p>
        <button 
          className="checkout-trigger-btn"
          onClick={() => setShowAuthModal(true)}
          style={{ backgroundColor: "var(--primary)" }}
        >
          Log In
        </button>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="profile-page-grid animate-fade-in">
        
        {/* Left Side: Profile Sidebar menu */}
        <aside className="profile-sidebar">
          
          {/* Welcome User card */}
          <div className="profile-user-card">
            <div className="avatar-placeholder">
              {user.fullname ? user.fullname.charAt(0).toUpperCase() : "U"}
            </div>
            <div>
              <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>Hello,</span>
              <h3 style={{ fontSize: "16px", fontWeight: "700" }}>{user.fullname}</h3>
            </div>
          </div>

          {/* Tab Navigation Menu */}
          <ul className="profile-menu">
            <li 
              className={`profile-menu-item ${currentTab === "profile" ? "active" : ""}`}
              onClick={() => setTab("profile")}
            >
              <User size={18} />
              Personal Info
            </li>
            
            <li 
              className={`profile-menu-item ${currentTab === "addresses" ? "active" : ""}`}
              onClick={() => setTab("addresses")}
            >
              <MapPin size={18} />
              Manage Addresses
            </li>
            
            <li 
              className={`profile-menu-item ${currentTab === "orders" ? "active" : ""}`}
              onClick={() => setTab("orders")}
            >
              <Package size={18} />
              My Orders ({orders.length})
            </li>

            <li 
              className="profile-menu-item"
              onClick={logout}
              style={{ color: "var(--danger)", borderBottom: "none" }}
            >
              <LogOut size={18} />
              Sign Out
            </li>
          </ul>

        </aside>

        {/* Right Side: Profile Content Panel */}
        <main className="profile-content-panel">
          
          {/* TAB 1: PROFILE DETAILS */}
          {currentTab === "profile" && (
            <div className="animate-fade-in">
              <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "24px" }}>Personal Information</h2>
              <form onSubmit={handleUpdateProfile} style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "480px" }}>
                
                <div className="form-input-container">
                  <span className="form-input-label">Full Name</span>
                  <input 
                    type="text" 
                    className="address-text-input" 
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-input-container">
                  <span className="form-input-label">Email Address</span>
                  <input 
                    type="email" 
                    className="address-text-input" 
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-input-container">
                  <span className="form-input-label">Username</span>
                  <input 
                    type="text" 
                    className="address-text-input" 
                    value={user.username}
                    style={{ backgroundColor: "#f9f9f9", cursor: "not-allowed" }}
                    disabled
                  />
                  <span style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                    Username cannot be changed.
                  </span>
                </div>

                <button type="submit" className="view-all-btn" style={{ width: "fit-content", marginTop: "8px" }}>
                  Save Profile Details
                </button>

              </form>
            </div>
          )}

          {/* TAB 2: ADDRESS BOOK */}
          {currentTab === "addresses" && (
            <div className="animate-fade-in">
              <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "20px" }}>Manage Addresses</h2>

              {!showAddressForm ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  
                  <button 
                    className="view-all-btn"
                    onClick={() => {
                      setEditingAddressId(null);
                      setShowAddressForm(true);
                    }}
                    style={{ width: "fit-content", border: "1px solid var(--border-dark)", backgroundColor: "white", color: "var(--primary)" }}
                  >
                    + ADD NEW ADDRESS
                  </button>

                  <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "12px" }}>
                    {addresses.length > 0 ? (
                      addresses.map((addr) => (
                        <div 
                          key={addr._id} 
                          style={{
                            border: "1px solid var(--border-color)",
                            padding: "20px",
                            borderRadius: "4px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start"
                          }}
                        >
                          <div>
                            <span style={{ fontWeight: "700", fontSize: "14px" }}>{addr.name}</span>
                            <span style={{ fontSize: "11px", background: "#f0f0f0", padding: "2px 6px", borderRadius: "2px", marginLeft: "8px", fontWeight: "600" }}>
                              Home
                            </span>
                            {addr.isDefault && (
                              <span style={{ fontSize: "11px", background: "var(--success-light)", color: "var(--success)", padding: "2px 6px", borderRadius: "2px", marginLeft: "8px", fontWeight: "600" }}>
                                DEFAULT
                              </span>
                            )}
                            <p style={{ fontSize: "13px", marginTop: "6px" }}>
                              {addr.street}, {addr.locality && `${addr.locality}, `}{addr.city}, {addr.state} - <span style={{ fontWeight: "700" }}>{addr.pincode}</span>
                            </p>
                            <p style={{ fontSize: "13px", fontWeight: "600", marginTop: "4px" }}>Phone: {addr.phone}</p>
                            
                            <div style={{ display: "flex", gap: "16px", marginTop: "12px" }}>
                              <button 
                                style={{ color: "var(--primary)", fontWeight: "600", fontSize: "13px" }}
                                onClick={() => handleEditAddressClick(addr)}
                              >
                                Edit
                              </button>
                              <button 
                                style={{ color: "var(--danger)", fontWeight: "600", fontSize: "13px" }}
                                onClick={() => deleteAddress(addr._id)}
                              >
                                Delete
                              </button>
                              {!addr.isDefault && (
                                <button 
                                  style={{ color: "var(--text-muted)", fontWeight: "600", fontSize: "13px" }}
                                  onClick={() => updateAddress(addr._id, { isDefault: true })}
                                >
                                  Set as Default
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p style={{ color: "var(--text-muted)", fontSize: "14px", textAlign: "center", padding: "40px 0" }}>
                        No delivery addresses registered. Add one to complete checkouts smoothly.
                      </p>
                    )}
                  </div>

                </div>
              ) : (
                <form className="address-form-box" onSubmit={handleSaveAddress} style={{ display: "grid", marginTop: "0" }}>
                  <h3 style={{ gridColumn: "span 2", fontSize: "15px", fontWeight: "700", marginBottom: "8px" }}>
                    {editingAddressId ? "Edit Address" : "Add New Address"}
                  </h3>
                  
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
                    <span className="form-input-label">Address Lines *</span>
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
                    <span className="form-input-label">Locality / Landmark</span>
                    <input
                      type="text"
                      className="address-text-input"
                      value={addrLocality}
                      onChange={(e) => setAddrLocality(e.target.value)}
                    />
                  </div>

                  <div style={{ gridColumn: "span 2", display: "flex", gap: "12px", marginTop: "12px" }}>
                    <button type="submit" className="view-all-btn">
                      SAVE ADDRESS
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
          )}

          {/* TAB 3: PAST ORDERS */}
          {currentTab === "orders" && (
            <div className="animate-fade-in">
              <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "20px" }}>My Orders</h2>
              
              <div className="order-history-list">
                {orders.length > 0 ? (
                  orders.map((order) => (
                    <div key={order._id} className="order-history-card">
                      
                      {/* Order Details Header */}
                      <div className="order-history-header">
                        <span>ORDER ID: #{order._id}</span>
                        <span>
                          PLACED ON: {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric"
                          })}
                        </span>
                        <span 
                          className={`status-badge ${order.isPaid ? "paid" : "pending"}`}
                        >
                          {order.isPaid ? "PAID" : "COD - UNPAID"}
                        </span>
                      </div>

                      {/* Items loop */}
                      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                        {order.orderItems.map((item, idx) => (
                          <div 
                            key={idx} 
                            style={{ 
                              display: "flex", 
                              gap: "16px",
                              alignItems: "center",
                              borderBottom: idx < order.orderItems.length - 1 ? "1px solid var(--border-color)" : "none",
                              paddingBottom: idx < order.orderItems.length - 1 ? "12px" : "0"
                            }}
                          >
                            <img 
                              src={item.thumbnail} 
                              alt={item.title} 
                              style={{ width: "60px", height: "60px", objectFit: "contain", border: "1px solid var(--border-color)", padding: "4px", borderRadius: "4px" }} 
                            />
                            <div style={{ flexGrow: 1 }}>
                              <h4 style={{ fontSize: "14px", fontWeight: "600", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                                {item.title}
                              </h4>
                              <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>
                                Qty: {item.quantity} | Unit Price: {formattedPrice(item.price)}
                              </p>
                            </div>
                            <span style={{ fontWeight: "700", fontSize: "15px" }}>
                              {formattedPrice(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Order Summary Footer */}
                      <div 
                        style={{ 
                          borderTop: "1px solid var(--border-color)", 
                          marginTop: "16px", 
                          paddingTop: "12px", 
                          display: "flex", 
                          justifyContent: "space-between",
                          alignItems: "center",
                          fontSize: "14px"
                        }}
                      >
                        <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--primary)", fontWeight: "600" }}>
                          <CircleDot size={14} fill="var(--primary)" />
                          Arriving by next week. Shipping standard.
                        </span>
                        
                        <div style={{ textAlign: "right" }}>
                          <span style={{ color: "var(--text-muted)", marginRight: "8px" }}>Total Amount Paid:</span>
                          <span style={{ fontWeight: "700", fontSize: "18px" }}>{formattedPrice(order.totalPrice)}</span>
                        </div>
                      </div>

                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-muted)" }}>
                    <p style={{ fontSize: "15px", marginBottom: "12px" }}>You have not placed any orders yet.</p>
                    <button className="view-all-btn" onClick={() => navigate("/")}>
                      Start Shopping
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

        </main>

      </div>
    </div>
  );
}
