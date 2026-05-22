import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, ShoppingCart, User, LogOut, ChevronDown, Plus, ShieldCheck } from "lucide-react";
import { AppContext } from "../context/AppContext";

export default function Header() {
  const {
    user,
    cart,
    logout,
    searchQuery,
    setSearchQuery,
    showAuthModal,
    setShowAuthModal,
    login,
    triggerToast,
    isBackendOnline
  } = useContext(AppContext);

  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim() !== "") {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate("/products");
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!authEmail || !authPassword || (isRegister && !authName)) {
      triggerToast("Please fill in all required fields", "danger");
      return;
    }

    const success = await login(authEmail, authPassword, isRegister, authName);
    if (success || (!isBackendOnline && !isRegister)) {
      // Clear forms
      setAuthEmail("");
      setAuthPassword("");
      setAuthName("");
    }
  };

  return (
    <>
      <header className="header-wrapper">
        <div className="header-container">
          
          {/* Logo Section */}
          <Link to="/" className="logo-section">
            <span style={{ color: "white" }}>Shopmi</span>
            <span className="logo-sub">
              Explore <span style={{ fontWeight: "700", fontStyle: "italic" }}>Plus</span>
              <Plus size={10} strokeWidth={4} />
            </span>
          </Link>

          {/* Search Bar */}
          <form className="search-section" onSubmit={handleSearchSubmit}>
            <div className="search-box">
              <input
                type="text"
                placeholder="Search for products, brands and more"
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="search-button">
                <Search size={20} strokeWidth={2.5} />
              </button>
            </div>
          </form>

          {/* Nav Items */}
          <div className="nav-links">
            {user ? (
              <div 
                className="nav-item"
                onMouseEnter={() => setShowDropdown(true)}
                onMouseLeave={() => setShowDropdown(false)}
                onClick={() => navigate("/profile")}
                style={{ position: "relative", padding: "10px 0" }}
              >
                <span style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}>
                  {user.fullname.split(" ")[0]}
                  <ChevronDown size={14} />
                </span>
                
                {/* Account Hover Dropdown */}
                {showDropdown && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: "white",
                      color: "var(--text-dark)",
                      minWidth: "160px",
                      borderRadius: "2px",
                      boxShadow: "var(--shadow-hover)",
                      padding: "8px 0",
                      zIndex: 1001,
                      display: "flex",
                      flexDirection: "column"
                    }}
                  >
                    <Link
                      to="/profile"
                      style={{ padding: "10px 16px", fontSize: "14px" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      My Profile
                    </Link>
                    <Link
                      to="/profile?tab=orders"
                      style={{ padding: "10px 16px", fontSize: "14px" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      Orders
                    </Link>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        logout();
                      }}
                      style={{
                        padding: "10px 16px",
                        textAlign: "left",
                        fontSize: "14px",
                        borderTop: "1px solid var(--border-color)",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        color: "var(--danger)",
                        width: "100%"
                      }}
                    >
                      <LogOut size={14} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button 
                className="login-btn"
                onClick={() => {
                  setIsRegister(false);
                  setShowAuthModal(true);
                }}
              >
                Login
              </button>
            )}

            <Link to="/cart" className="nav-item">
              <span style={{ position: "relative", display: "flex", alignItems: "center", gap: "6px" }}>
                <ShoppingCart size={20} />
                Cart
                {totalCartItems > 0 && <span className="badge">{totalCartItems}</span>}
              </span>
            </Link>

            {user?.role === "admin" && (
              <span style={{ display: "flex", alignItems: "center", gap: "4px", color: "var(--secondary)" }}>
                <ShieldCheck size={16} />
                Admin
              </span>
            )}
          </div>

        </div>
      </header>

      {/* Auth Modal Modal */}
      {showAuthModal && (
        <div className="auth-modal-backdrop" onClick={() => setShowAuthModal(false)}>
          <div className="auth-modal animate-fade-in" onClick={(e) => e.stopPropagation()}>
            
            {/* Left Info Panel */}
            <div className="auth-sidebar">
              <div>
                <h2 style={{ fontSize: "28px", fontWeight: "600", marginBottom: "16px" }}>
                  {isRegister ? "Signup" : "Login"}
                </h2>
                <p style={{ color: "#dbdbdb", fontSize: "15px", lineHeight: "1.5" }}>
                  {isRegister 
                    ? "Sign up with your credentials to get started on India's favorite store!" 
                    : "Get access to your Orders, Wishlist and Recommendations"}
                </p>
              </div>
              <span style={{ fontWeight: "700", fontStyle: "italic", fontSize: "20px" }}>Shopmi</span>
            </div>

            {/* Right Form Panel */}
            <form className="auth-form-box" onSubmit={handleAuthSubmit}>
              
              {/* Premium Live Database / Offline Banner */}
              {isBackendOnline ? (
                <div style={{
                  background: "#e6f4ea",
                  color: "#137333",
                  border: "1px solid #c2e7c9",
                  padding: "12px 14px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  lineHeight: "1.5",
                  marginBottom: "20px"
                }}>
                  <div style={{ fontWeight: "700", display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#1e8e3e", display: "inline-block" }}></span>
                    Database Connected (MongoDB Compass Live)
                  </div>
                  <p style={{ margin: 0, color: "#3c4043" }}>
                    Register a new account or log in. Your cart, addresses, and orders will be saved directly in MongoDB Compass!
                  </p>
                  <div style={{ color: "#137333", fontSize: "11px", fontWeight: "600", marginTop: "6px", background: "white", padding: "4px 8px", borderRadius: "2px", border: "1px solid #c2e7c9" }}>
                    💡 Seeded account: <code style={{ color: "#a51d24", fontFamily: "monospace" }}>dummy_seeder@example.com</code> / password: <code style={{ color: "#a51d24", fontFamily: "monospace" }}>password123</code>
                  </div>
                </div>
              ) : (
                <div style={{
                  background: "#fef7e0",
                  color: "#b06000",
                  border: "1px solid #fde293",
                  padding: "12px 14px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  lineHeight: "1.5",
                  marginBottom: "20px"
                }}>
                  <div style={{ fontWeight: "700", marginBottom: "4px" }}>⚠️ Running in Mock Simulator Mode</div>
                  <p style={{ margin: 0, color: "#3c4043" }}>
                    The backend server is offline. Registrations and logins are mock-only and saved locally on your browser.
                  </p>
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                
                {isRegister && (
                  <input
                    type="text"
                    placeholder="Enter Full Name"
                    className="auth-form-input"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    required
                  />
                )}

                <input
                  type="email"
                  placeholder="Enter Email / Username"
                  className="auth-form-input"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required
                />

                <input
                  type="password"
                  placeholder="Enter Password"
                  className="auth-form-input"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  required
                />

              </div>

              <div style={{ marginTop: "32px", display: "flex", flexDirection: "column", gap: "16px" }}>
                <button type="submit" className="auth-action-btn">
                  {isRegister ? "SIGN UP" : "LOGIN"}
                </button>

                <button
                  type="button"
                  style={{ color: "var(--primary)", fontWeight: "600", fontSize: "14px" }}
                  onClick={() => setIsRegister(!isRegister)}
                >
                  {isRegister ? "Existing User? Log in" : "New to Shopmi? Create an account"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </>
  );
}
