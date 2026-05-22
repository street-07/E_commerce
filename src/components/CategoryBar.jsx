import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Laptop, Smartphone, Shirt, Home, Tv, LayoutGrid } from "lucide-react";

export default function CategoryBar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentCategory = searchParams.get("category");

  const categories = [
    { name: "All", value: "", icon: LayoutGrid },
    { name: "Mobiles", value: "mobiles", icon: Smartphone },
    { name: "Electronics", value: "electronics", icon: Laptop },
    { name: "Fashion", value: "fashion", icon: Shirt },
    { name: "Home & Furniture", value: "home", icon: Home },
    { name: "Appliances", value: "appliances", icon: Tv }
  ];

  const handleCategoryClick = (val) => {
    if (val === "") {
      navigate("/products");
    } else {
      navigate(`/products?category=${val}`);
    }
  };

  return (
    <div className="category-ribbon">
      <div className="container category-list">
        {categories.map((cat, idx) => {
          const Icon = cat.icon;
          const isActive = currentCategory === cat.value || (cat.value === "" && !currentCategory);
          return (
            <div
              key={idx}
              className="category-item"
              onClick={() => handleCategoryClick(cat.value)}
              style={{ color: isActive ? "var(--primary)" : "var(--text-dark)" }}
            >
              <div 
                className="category-icon-bg"
                style={{
                  backgroundColor: isActive ? "var(--primary)" : "#f0f5ff",
                  color: isActive ? "var(--white)" : "var(--primary)"
                }}
              >
                <Icon size={22} />
              </div>
              <span>{cat.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
