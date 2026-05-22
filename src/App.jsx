import React, { useState, useEffect, useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import ProductList from "./pages/ProductList";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Profile from "./pages/Profile";
import { AppContext } from "./context/AppContext";

// Mock Products matching database seeds exactly
const MOCK_PRODUCTS = [
  {
    _id: "p1",
    title: "Apple iPhone 15 Pro Max (256 GB, Titanium)",
    description: "The iPhone 15 Pro Max is forged in titanium and features the groundbreaking A17 Pro chip, a customizable Action button, and the most powerful iPhone camera system ever.",
    price: 159900,
    discountPercentage: 8,
    stock: 25,
    brand: "Apple",
    category: "mobiles",
    thumbnail: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&auto=format&fit=crop&q=60",
    images: ["https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&auto=format&fit=crop&q=60"],
    rating: 4.8,
    numReviews: 2,
    reviews: [
      { username: "RohanS", rating: 5, comment: "Absolutely phenomenal performance. The titanium finish feels premium!", createdAt: new Date().toISOString() }
    ]
  },
  {
    _id: "p2",
    title: "Samsung Galaxy S24 Ultra (5G, 256 GB, Gray)",
    description: "Welcome to the era of mobile AI. With Galaxy S24 Ultra in your hands, you can unleash whole new levels of creativity, productivity and possibility.",
    price: 129999,
    discountPercentage: 12,
    stock: 30,
    brand: "Samsung",
    category: "mobiles",
    thumbnail: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&auto=format&fit=crop&q=60",
    images: ["https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&auto=format&fit=crop&q=60"],
    rating: 4.9,
    numReviews: 1,
    reviews: [{ username: "Amit_92", rating: 5, comment: "The display and zoom camera are out of this world!" }]
  },
  {
    _id: "p3",
    title: "OnePlus 12 (Silky Black, 16GB RAM, 512GB)",
    description: "The OnePlus 12 is a flagship smartphone boasting Snapdragon 8 Gen 3, a gorgeous 2K AMOLED screen, and custom 4th Gen Hasselblad Camera system.",
    price: 69999,
    discountPercentage: 5,
    stock: 45,
    brand: "OnePlus",
    category: "mobiles",
    thumbnail: "https://images.unsplash.com/photo-1565630916779-e303be97b6f5?w=500&auto=format&fit=crop&q=60",
    images: ["https://images.unsplash.com/photo-1565630916779-e303be97b6f5?w=500&auto=format&fit=crop&q=60"],
    rating: 4.7,
    numReviews: 1,
    reviews: [{ username: "Nikhil_D", rating: 5, comment: "Fastest charging ever. Smooth screen experience." }]
  },
  {
    _id: "p4",
    title: "Google Pixel 8 Pro (128 GB, Bay Blue)",
    description: "Pixel 8 Pro is the all-pro phone engineered by Google. It has the best of Google AI, the most advanced Pixel Camera yet, and can translate on the spot.",
    price: 93999,
    discountPercentage: 10,
    stock: 18,
    brand: "Google",
    category: "mobiles",
    thumbnail: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&auto=format&fit=crop&q=60",
    images: ["https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&auto=format&fit=crop&q=60"],
    rating: 4.6,
    numReviews: 1,
    reviews: [{ username: "TechGuru", rating: 4, comment: "Clean Android experience, software magic is unmatched." }]
  },
  {
    _id: "p5",
    title: "Sony WH-1000XM5 Wireless Headphones",
    description: "Industry leading noise cancellation with two processors controlling 8 microphones, exceptional call quality, and futuristic touch controls.",
    price: 29990,
    discountPercentage: 15,
    stock: 50,
    brand: "Sony",
    category: "electronics",
    thumbnail: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60",
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60"],
    rating: 4.8,
    numReviews: 2,
    reviews: [
      { username: "Siddharth", rating: 5, comment: "Noise cancellation is spooky quiet. Sound quality is stellar." }
    ]
  },
  {
    _id: "p6",
    title: "Apple MacBook Pro M3 Max (14-inch, 36GB RAM)",
    description: "The 14-inch MacBook Pro blasts forward with M3 Max, an incredibly advanced chip that brings massive performance for demanding workflows.",
    price: 199900,
    discountPercentage: 6,
    stock: 12,
    brand: "Apple",
    category: "electronics",
    thumbnail: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=60",
    images: ["https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=60"],
    rating: 4.9,
    numReviews: 1,
    reviews: [{ username: "DevProd", rating: 5, comment: "Compiled my project in seconds. Battery is unreal." }]
  },
  {
    _id: "p7",
    title: "ASUS ROG Zephyrus G14 Gaming Laptop",
    description: "Pack serious power in a lightweight 14-inch chassis. Features AMD Ryzen 9, NVIDIA RTX 4060, and a stunning Nebula HDR display.",
    price: 145990,
    discountPercentage: 18,
    stock: 15,
    brand: "ASUS",
    category: "electronics",
    thumbnail: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500&auto=format&fit=crop&q=60",
    images: ["https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500&auto=format&fit=crop&q=60"],
    rating: 4.8,
    numReviews: 1,
    reviews: [{ username: "GamerBoy", rating: 5, comment: "Best portable gaming laptop. Runs AAA titles easily." }]
  },
  {
    _id: "p8",
    title: "iPad Air M2 (11-inch, Wi-Fi, 128 GB)",
    description: "iPad Air is powered by the incredibly fast Apple M2 chip. It features a stunning Liquid Retina display and new landscape camera.",
    price: 59900,
    discountPercentage: 5,
    stock: 22,
    brand: "Apple",
    category: "electronics",
    thumbnail: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&auto=format&fit=crop&q=60",
    images: ["https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&auto=format&fit=crop&q=60"],
    rating: 4.5,
    numReviews: 1,
    reviews: [{ username: "ArtStudent", rating: 4, comment: "Great with the Apple Pencil. Perfect for drawing." }]
  },
  {
    _id: "p9",
    title: "Nike Air Max SYSTM Men's Sneakers",
    description: "Bringing back everything you love about your favorite '80s models, the Nike Air Max SYSTM delivers comfort and performance.",
    price: 8495,
    discountPercentage: 30,
    stock: 60,
    brand: "Nike",
    category: "fashion",
    thumbnail: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60",
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60"],
    rating: 4.7,
    numReviews: 1,
    reviews: [{ username: "RunningMan", rating: 5, comment: "Extremely comfortable for daily runs and casual wear." }]
  },
  {
    _id: "p10",
    title: "High-Back Ergonomic Office Chair",
    description: "Engineered to keep you supported and focused. Custom mesh back for airflow, lumbar lock support, and smooth multi-angle recline.",
    price: 12499,
    discountPercentage: 40,
    stock: 40,
    brand: "Sleepyhead",
    category: "home",
    thumbnail: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=500&auto=format&fit=crop&q=60",
    images: ["https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=500&auto=format&fit=crop&q=60"],
    rating: 4.8,
    numReviews: 1,
    reviews: [{ username: "WFH_Pro", rating: 5, comment: "Saved my back during long work calls. Excellent comfort." }]
  },
  {
    _id: "p11",
    title: "Dyson V15 Detect Cordless Vacuum",
    description: "Dyson's most powerful, intelligent cordless vacuum. Counts and measures the size of dust particles with laser illumination.",
    price: 65900,
    discountPercentage: 15,
    stock: 10,
    brand: "Dyson",
    category: "appliances",
    thumbnail: "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=500&auto=format&fit=crop&q=60",
    images: ["https://images.unsplash.com/photo-1558317374-067fb5f30001?w=500&auto=format&fit=crop&q=60"],
    rating: 4.9,
    numReviews: 1,
    reviews: [{ username: "CleanFreak", rating: 5, comment: "The laser light reveals dirt you didn't even know existed!" }]
  }
];

export const AppProvider = ({ children }) => {
  const API_URL = window.location.hostname === "127.0.0.1" 
    ? "http://127.0.0.1:8000/api/v1" 
    : "http://localhost:8000/api/v1";

  // Global State variables
  const [isBackendOnline, setIsBackendOnline] = useState(false);
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [user, setUser] = useState(() => {
    const localUser = localStorage.getItem("shopmi_user");
    return localUser ? JSON.parse(localUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("shopmi_token"));
  const [cart, setCart] = useState(() => {
    const localUser = localStorage.getItem("shopmi_user");
    if (localUser) {
      const u = JSON.parse(localUser);
      const userKey = u.email || u.username || "offline_user";
      const localCart = localStorage.getItem(`shopmi_cart_${userKey}`);
      return localCart ? JSON.parse(localCart) : [];
    } else {
      const guestCart = localStorage.getItem("shopmi_cart_guest");
      return guestCart ? JSON.parse(guestCart) : [];
    }
  });

  const [addresses, setAddresses] = useState(() => {
    const localUser = localStorage.getItem("shopmi_user");
    if (localUser) {
      const u = JSON.parse(localUser);
      const userKey = u.email || u.username || "offline_user";
      const localAddr = localStorage.getItem(`shopmi_addresses_${userKey}`);
      return localAddr ? JSON.parse(localAddr) : [];
    }
    return [];
  });

  const [orders, setOrders] = useState(() => {
    const localUser = localStorage.getItem("shopmi_user");
    if (localUser) {
      const u = JSON.parse(localUser);
      const userKey = u.email || u.username || "offline_user";
      const localOrders = localStorage.getItem(`shopmi_orders_${userKey}`);
      return localOrders ? JSON.parse(localOrders) : [];
    }
    return [];
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [toast, setToast] = useState(null);

  // Trigger brief alert banner
  const triggerToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // Check Backend Connectivity on mount
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await fetch(`${API_URL}/products`);
        if (res.ok) {
          const data = await res.json();
          setIsBackendOnline(true);
          if (data.data && data.data.products && data.data.products.length > 0) {
            setProducts(data.data.products);
          }
        }
      } catch (err) {
        setIsBackendOnline(false);
        console.log("⚠️ Backend offline, running in offline mock simulator mode.");
      }
    };
    checkBackend();
  }, []);

  // Sync state variables to localStorage for offline simulator or mock session
  useEffect(() => {
    if (!isBackendOnline || !token) {
      if (user) {
        const userKey = user.email || user.username || "offline_user";
        localStorage.setItem(`shopmi_cart_${userKey}`, JSON.stringify(cart));
      } else {
        localStorage.setItem("shopmi_cart_guest", JSON.stringify(cart));
      }
    }
  }, [cart, isBackendOnline, user, token]);

  useEffect(() => {
    if ((!isBackendOnline || !token) && user) {
      const userKey = user.email || user.username || "offline_user";
      localStorage.setItem(`shopmi_addresses_${userKey}`, JSON.stringify(addresses));
    }
  }, [addresses, isBackendOnline, user, token]);

  useEffect(() => {
    if ((!isBackendOnline || !token) && user) {
      const userKey = user.email || user.username || "offline_user";
      localStorage.setItem(`shopmi_orders_${userKey}`, JSON.stringify(orders));
    }
  }, [orders, isBackendOnline, user, token]);

  // Load and manage user-scoped data (Cart, Addresses, Orders)
  useEffect(() => {
    if (!user) {
      // Logged out / Guest user
      if (!isBackendOnline || !token) {
        const localCart = localStorage.getItem("shopmi_cart_guest");
        setCart(localCart ? JSON.parse(localCart) : []);
      } else {
        setCart([]);
      }
      setAddresses([]);
      setOrders([]);
      return;
    }

    if (isBackendOnline && token) {
      // Clear previous state first to prevent cross-account flash of data
      setCart([]);
      setAddresses([]);
      setOrders([]);

      // Fetch Cart
      fetch(`${API_URL}/users/cart`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.data) {
            setCart(data.data);
          }
        })
        .catch(err => console.error("Error fetching cart:", err));

      // Fetch Addresses
      fetch(`${API_URL}/users/addresses`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.data) {
            setAddresses(data.data);
          }
        })
        .catch(err => console.error("Error fetching addresses:", err));

      // Fetch Orders
      fetch(`${API_URL}/orders/my-orders`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.data) {
            setOrders(data.data);
          }
        })
        .catch(err => console.error("Error fetching orders:", err));
    } else {
      // Offline Mock Simulator Mode or Mock User: Load from user-scoped localStorage keys
      const userKey = user.email || user.username || "offline_user";
      
      const localCart = localStorage.getItem(`shopmi_cart_${userKey}`);
      setCart(localCart ? JSON.parse(localCart) : []);

      const localAddr = localStorage.getItem(`shopmi_addresses_${userKey}`);
      setAddresses(localAddr ? JSON.parse(localAddr) : [
        {
          _id: "a_" + Date.now(),
          name: user.fullname || "Ujjwal Kumar",
          phone: "9876543210",
          street: "H-24, Sector 62",
          city: "Noida",
          state: "Uttar Pradesh",
          pincode: "201301",
          locality: "Near Stellar IT Park",
          isDefault: true
        }
      ]);

      const localOrders = localStorage.getItem(`shopmi_orders_${userKey}`);
      setOrders(localOrders ? JSON.parse(localOrders) : []);
    }
  }, [isBackendOnline, token, user]);

  // Auth Operations
  const login = async (usernameOrEmail, password, isRegister = false, fullname = "") => {
    if (!isBackendOnline) {
      // Mock Accounts management in local storage for offline simulator
      const mockUsersStr = localStorage.getItem("shopmi_mock_users");
      const mockUsers = mockUsersStr ? JSON.parse(mockUsersStr) : [];

      if (isRegister) {
        // Enforce single email constraint in mock mode
        if (mockUsers.some(u => u.email === usernameOrEmail)) {
          triggerToast("User with this email already exists!", "danger");
          return false;
        }

        const mockUser = {
          _id: "u_" + Date.now(),
          fullname,
          username: usernameOrEmail.split("@")[0],
          email: usernameOrEmail,
          role: "user"
        };
        
        mockUsers.push({ ...mockUser, password });
        localStorage.setItem("shopmi_mock_users", JSON.stringify(mockUsers));

        setUser(mockUser);
        localStorage.setItem("shopmi_user", JSON.stringify(mockUser));
        triggerToast("Registration Successful (Mock Dev Mode)!", "success");
      } else {
        const existing = mockUsers.find(u => u.email === usernameOrEmail || u.username === usernameOrEmail);
        
        if (existing) {
          if (existing.password === password) {
            setUser(existing);
            localStorage.setItem("shopmi_user", JSON.stringify(existing));
            triggerToast("Logged in successfully (Mock Dev Mode)!", "success");
          } else {
            triggerToast("Invalid user credentials (Mock Dev Mode)", "danger");
            return false;
          }
        } else {
          // Resilient auto-creation with email-specific name (avoid generic Ujjwal fallback)
          const derivedName = usernameOrEmail.split("@")[0];
          const formattedName = derivedName.charAt(0).toUpperCase() + derivedName.slice(1);
          
          const mockUser = {
            _id: "u_" + Date.now(),
            fullname: formattedName,
            username: derivedName,
            email: usernameOrEmail,
            role: "user"
          };
          
          mockUsers.push({ ...mockUser, password });
          localStorage.setItem("shopmi_mock_users", JSON.stringify(mockUsers));

          setUser(mockUser);
          localStorage.setItem("shopmi_user", JSON.stringify(mockUser));
          triggerToast(`Account created & Logged in as ${formattedName} (Mock Dev Mode)!`, "success");
        }
      }
      setShowAuthModal(false);
      return true;
    }

    try {
      const endpoint = isRegister ? `${API_URL}/users/register` : `${API_URL}/users/login`;
      const body = isRegister 
        ? { fullname, email: usernameOrEmail, username: usernameOrEmail.split("@")[0], password } 
        : { email: usernameOrEmail.includes("@") ? usernameOrEmail : undefined, username: !usernameOrEmail.includes("@") ? usernameOrEmail : undefined, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      if (isRegister) {
        triggerToast("Registered successfully! Logging you in...", "success");
        return await login(usernameOrEmail, password, false);
      } else {
        const loggedUser = data.data.user;
        const loggedToken = data.data.accessToken;
        setUser(loggedUser);
        setToken(loggedToken);
        localStorage.setItem("shopmi_user", JSON.stringify(loggedUser));
        localStorage.setItem("shopmi_token", loggedToken);
        triggerToast("Welcome back, " + loggedUser.fullname, "success");
        setShowAuthModal(false);
        return true;
      }
    } catch (err) {
      triggerToast(err.message, "danger");
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("shopmi_user");
    localStorage.removeItem("shopmi_token");
    setCart([]);
    setOrders([]);
    setAddresses([]);
    triggerToast("Logged out successfully", "success");
  };

  // Cart Operations
  const addToCart = async (product, quantity = 1) => {
    if (isBackendOnline && token && user) {
      try {
        const res = await fetch(`${API_URL}/users/cart`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({ productId: product._id, quantity })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setCart(data.data);
          triggerToast(`Added ${product.title} to cart!`);
          return;
        }
      } catch (err) {
        console.error("Failed to sync add to cart with backend", err);
      }
    }

    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.product._id === product._id);
      if (existingItem) {
        triggerToast(`Updated ${product.title} quantity!`);
        return prevCart.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      triggerToast(`Added ${product.title} to cart!`);
      return [...prevCart, { product, quantity }];
    });
  };

  const removeFromCart = async (productId) => {
    if (isBackendOnline && token && user) {
      try {
        const res = await fetch(`${API_URL}/users/cart/${productId}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setCart(data.data);
          triggerToast("Removed item from cart", "success");
          return;
        }
      } catch (err) {
        console.error("Failed to sync remove from cart with backend", err);
      }
    }

    setCart((prevCart) => prevCart.filter((item) => item.product._id !== productId));
    triggerToast("Removed item from cart", "success");
  };

  const updateCartQty = async (productId, newQty) => {
    if (newQty < 1) return;

    if (isBackendOnline && token && user) {
      try {
        const res = await fetch(`${API_URL}/users/cart/${productId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({ quantity: newQty })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setCart(data.data);
          return;
        }
      } catch (err) {
        console.error("Failed to sync update cart qty with backend", err);
      }
    }

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product._id === productId ? { ...item, quantity: newQty } : item
      )
    );
  };

  const clearCart = async () => {
    if (isBackendOnline && token && user) {
      try {
        await fetch(`${API_URL}/users/cart/clear`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
      } catch (err) {
        console.error("Failed to sync clear cart with backend", err);
      }
    }
    setCart([]);
  };

  // Address CRUD Operations
  const addAddress = async (addr) => {
    if (isBackendOnline && token && user) {
      try {
        const res = await fetch(`${API_URL}/users/addresses`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(addr)
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setAddresses(data.data);
          triggerToast("Delivery Address added successfully!");
          return;
        }
      } catch (err) {
        console.error("Failed to sync add address with backend", err);
      }
    }

    const newAddr = { ...addr, _id: "a_" + Date.now() };
    if (addr.isDefault) {
      setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: false })).concat(newAddr));
    } else {
      setAddresses((prev) => [...prev, newAddr]);
    }
    triggerToast("Delivery Address added successfully!");
  };

  const deleteAddress = async (id) => {
    if (isBackendOnline && token && user) {
      try {
        const res = await fetch(`${API_URL}/users/addresses/${id}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setAddresses(data.data);
          triggerToast("Address deleted");
          return;
        }
      } catch (err) {
        console.error("Failed to sync delete address with backend", err);
      }
    }

    setAddresses((prev) => {
      const filtered = prev.filter((a) => a._id !== id);
      if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
        filtered[0].isDefault = true;
      }
      return filtered;
    });
    triggerToast("Address deleted");
  };

  const updateAddress = async (id, updatedFields) => {
    if (isBackendOnline && token && user) {
      try {
        const res = await fetch(`${API_URL}/users/addresses/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(updatedFields)
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setAddresses(data.data);
          triggerToast("Address updated!");
          return;
        }
      } catch (err) {
        console.error("Failed to sync update address with backend", err);
      }
    }

    setAddresses((prev) =>
      prev.map((a) => {
        if (a._id === id) {
          return { ...a, ...updatedFields };
        }
        if (updatedFields.isDefault) {
          return { ...a, isDefault: false };
        }
        return a;
      })
    );
    triggerToast("Address updated!");
  };

  // Checkout Placing Orders
  const placeOrder = async (orderData) => {
    if (isBackendOnline && token && user) {
      try {
        const payload = {
          orderItems: orderData.orderItems.map(item => ({
            product: item.product,
            title: item.title,
            quantity: item.quantity,
            price: item.price,
            thumbnail: item.thumbnail
          })),
          shippingAddress: orderData.shippingAddress,
          paymentMethod: orderData.paymentMethod,
          itemsPrice: orderData.itemsPrice,
          taxPrice: orderData.taxPrice,
          shippingPrice: orderData.shippingPrice,
          totalPrice: orderData.totalPrice
        };

        const res = await fetch(`${API_URL}/orders`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok && data.success) {
          const createdOrder = data.data;
          setOrders((prev) => [createdOrder, ...prev]);
          setCart([]);
          triggerToast("Order placed successfully! 🎉", "success");
          return createdOrder;
        } else {
          throw new Error(data.message || "Failed to place order");
        }
      } catch (err) {
        triggerToast(err.message, "danger");
        console.error("Failed to sync place order with backend", err);
        return null;
      }
    }

    const newOrder = {
      ...orderData,
      _id: "OD" + Math.floor(100000 + Math.random() * 900000),
      createdAt: new Date().toISOString(),
      isPaid: orderData.paymentMethod !== "COD",
      paidAt: orderData.paymentMethod !== "COD" ? new Date().toISOString() : null,
      isDelivered: false
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    triggerToast("Order placed successfully! 🎉", "success");
    return newOrder;
  };

  return (
    <AppContext.Provider
      value={{
        isBackendOnline,
        products,
        setProducts,
        user,
        setUser,
        cart,
        setCart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        addresses,
        addAddress,
        deleteAddress,
        updateAddress,
        orders,
        placeOrder,
        searchQuery,
        setSearchQuery,
        showAuthModal,
        setShowAuthModal,
        triggerToast,
        login,
        logout
      }}
    >
      {children}
      
      {/* Dynamic Alert Toast */}
      {toast && (
        <div 
          className={`animate-fade-in`} 
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            background: toast.type === "success" ? "var(--success)" : "var(--danger)",
            color: "white",
            padding: "12px 24px",
            borderRadius: "4px",
            fontWeight: "600",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            zIndex: 11000,
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}
        >
          {toast.message}
        </div>
      )}
    </AppContext.Provider>
  );
};

function App() {
  return (
    <AppProvider>
      <Router>
        <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
          <Header />
          <div style={{ flexGrow: 1 }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<ProductList />} />
              <Route path="/product/:productId" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
          
          {/* Global Shopmi Footer Footer */}
          <footer style={{ background: "#172337", color: "#878787", padding: "40px 0", marginTop: "40px", fontSize: "12px" }}>
            <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "24px" }}>
              <div>
                <h4 style={{ color: "white", marginBottom: "12px", textTransform: "uppercase", fontSize: "13px" }}>About</h4>
                <p style={{ marginBottom: "6px" }}>Contact Us</p>
                <p style={{ marginBottom: "6px" }}>About Us</p>
                <p style={{ marginBottom: "6px" }}>Careers</p>
                <p style={{ marginBottom: "6px" }}>Shopmi Stories</p>
              </div>
              <div>
                <h4 style={{ color: "white", marginBottom: "12px", textTransform: "uppercase", fontSize: "13px" }}>Help</h4>
                <p style={{ marginBottom: "6px" }}>Payments</p>
                <p style={{ marginBottom: "6px" }}>Shipping</p>
                <p style={{ marginBottom: "6px" }}>Cancellation & Returns</p>
                <p style={{ marginBottom: "6px" }}>FAQ</p>
              </div>
              <div>
                <h4 style={{ color: "white", marginBottom: "12px", textTransform: "uppercase", fontSize: "13px" }}>Consumer Policy</h4>
                <p style={{ marginBottom: "6px" }}>Cancellation & Returns</p>
                <p style={{ marginBottom: "6px" }}>Terms Of Use</p>
                <p style={{ marginBottom: "6px" }}>Security</p>
                <p style={{ marginBottom: "6px" }}>Privacy</p>
              </div>
              <div style={{ borderLeft: "1px solid #454d5e", paddingLeft: "24px" }}>
                <h4 style={{ color: "white", marginBottom: "12px", textTransform: "uppercase", fontSize: "13px" }}>Office Address</h4>
                <p style={{ lineHeight: "1.6" }}>
                  Shopmi Internet Private Limited,<br />
                  Buildings Alyssa, Begonia &<br />
                  Clove Embassy Tech Village,<br />
                  Outer Ring Road, Devarabeesanahalli Village,<br />
                  Bengaluru, 560103, Karnataka, India
                </p>
              </div>
            </div>
            <div className="container" style={{ borderTop: "1px solid #454d5e", marginTop: "30px", paddingTop: "20px", textAlign: "center", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
              <span>© 2026 Shopmi.com. All rights reserved. Created for demonstration.</span>
              <span>Payment Methods Simulated: UPI, Cards, Net Banking, COD</span>
            </div>
          </footer>
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
