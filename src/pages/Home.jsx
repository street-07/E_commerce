import React, { useContext, useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Zap } from "lucide-react";
import { AppContext } from "../context/AppContext";
import CategoryBar from "../components/CategoryBar";
import ProductCard from "../components/ProductCard";
import { useNavigate } from "react-router-dom";

const CAROUSEL_SLIDES = [
  {
    image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&auto=format&fit=crop&q=80",
    title: "Flagship Mobile Fest",
    subtitle: "Incredible Exchange Offers & No Cost EMI | Starting ₹9,999"
  },
  {
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop&q=80",
    title: "Big Electronics Sale",
    subtitle: "Laptops, Smart Watches & Audio | Up to 60% Off"
  },
  {
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&auto=format&fit=crop&q=80",
    title: "Summer Fashion Carnival",
    subtitle: "T-Shirts, Jeans & Footwear | Min 50% Off"
  }
];

export default function Home() {
  const { products } = useContext(AppContext);
  const navigate = useNavigate();
  const [activeSlide, setActiveSlide] = useState(0);
  const sliderInterval = useRef(null);

  // Automatically cycle banner slides
  useEffect(() => {
    startAutoSlide();
    return () => stopAutoSlide();
  }, []);

  const startAutoSlide = () => {
    stopAutoSlide();
    sliderInterval.current = setInterval(() => {
      setActiveSlide((prev) => (prev === CAROUSEL_SLIDES.length - 1 ? 0 : prev + 1));
    }, 5000);
  };

  const stopAutoSlide = () => {
    if (sliderInterval.current) clearInterval(sliderInterval.current);
  };

  const handlePrevSlide = () => {
    stopAutoSlide();
    setActiveSlide((prev) => (prev === 0 ? CAROUSEL_SLIDES.length - 1 : prev - 1));
    startAutoSlide();
  };

  const handleNextSlide = () => {
    stopAutoSlide();
    setActiveSlide((prev) => (prev === CAROUSEL_SLIDES.length - 1 ? 0 : prev + 1));
    startAutoSlide();
  };

  // Group products for home page carousels
  const dealsOfTheDay = products.slice(0, 6);
  const mobileProducts = products.filter(p => p.category === "mobiles");
  const electronicsProducts = products.filter(p => p.category === "electronics");

  const scrollSlider = (id, direction) => {
    const slider = document.getElementById(id);
    if (slider) {
      const scrollAmt = 300;
      slider.scrollLeft += direction === "left" ? -scrollAmt : scrollAmt;
    }
  };

  return (
    <div style={{ paddingBottom: "32px" }}>
      {/* Category Navigation Bar */}
      <CategoryBar />

      <div className="container">
        
        {/* Promotion Slider Banner */}
        <div 
          className="banner-slider animate-fade-in"
          onMouseEnter={stopAutoSlide}
          onMouseLeave={startAutoSlide}
        >
          <button className="slider-btn prev" onClick={handlePrevSlide}>
            <ChevronLeft size={24} />
          </button>
          
          {CAROUSEL_SLIDES.map((slide, idx) => (
            <div 
              key={idx} 
              className={`slide ${idx === activeSlide ? "active" : ""}`}
            >
              <img src={slide.image} alt={slide.title} className="slide-img" />
              <div 
                style={{
                  position: "absolute",
                  bottom: "0",
                  left: "0",
                  width: "100%",
                  padding: "40px 32px 24px 32px",
                  background: "linear-gradient(transparent, rgba(0,0,0,0.8))",
                  color: "white"
                }}
              >
                <h2 style={{ fontSize: "28px", fontWeight: "700" }}>{slide.title}</h2>
                <p style={{ fontSize: "16px", color: "#dbdbdb" }}>{slide.subtitle}</p>
              </div>
            </div>
          ))}

          <button className="slider-btn next" onClick={handleNextSlide}>
            <ChevronRight size={24} />
          </button>
        </div>

        {/* Section 1: Deals of the Day */}
        <section className="product-slider-section animate-fade-in">
          <div className="section-header">
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Zap size={22} fill="var(--secondary)" stroke="var(--primary)" />
              <h2 className="section-title">Deals of the Day</h2>
            </div>
            <button className="view-all-btn" onClick={() => navigate("/products")}>
              VIEW ALL
            </button>
          </div>
          
          <div className="slider-container">
            <button 
              className="slider-btn prev" 
              onClick={() => scrollSlider("slider-deals", "left")}
              style={{ height: "48px", width: "32px", opacity: 0.8 }}
            >
              <ChevronLeft size={20} />
            </button>
            
            <div className="slider-content" id="slider-deals">
              {dealsOfTheDay.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            <button 
              className="slider-btn next" 
              onClick={() => scrollSlider("slider-deals", "right")}
              style={{ height: "48px", width: "32px", opacity: 0.8 }}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </section>

        {/* Section 2: Top Deals on Electronics */}
        {electronicsProducts.length > 0 && (
          <section className="product-slider-section animate-fade-in">
            <div className="section-header">
              <h2 className="section-title">Top Electronics</h2>
              <button className="view-all-btn" onClick={() => navigate("/products?category=electronics")}>
                VIEW ALL
              </button>
            </div>
            
            <div className="slider-container">
              <button 
                className="slider-btn prev" 
                onClick={() => scrollSlider("slider-elec", "left")}
                style={{ height: "48px", width: "32px", opacity: 0.8 }}
              >
                <ChevronLeft size={20} />
              </button>
              
              <div className="slider-content" id="slider-elec">
                {electronicsProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              <button 
                className="slider-btn next" 
                onClick={() => scrollSlider("slider-elec", "right")}
                style={{ height: "48px", width: "32px", opacity: 0.8 }}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </section>
        )}

        {/* Section 3: Trending Mobiles */}
        {mobileProducts.length > 0 && (
          <section className="product-slider-section animate-fade-in">
            <div className="section-header">
              <h2 className="section-title">Trending Smartphones</h2>
              <button className="view-all-btn" onClick={() => navigate("/products?category=mobiles")}>
                VIEW ALL
              </button>
            </div>
            
            <div className="slider-container">
              <button 
                className="slider-btn prev" 
                onClick={() => scrollSlider("slider-mobile", "left")}
                style={{ height: "48px", width: "32px", opacity: 0.8 }}
              >
                <ChevronLeft size={20} />
              </button>
              
              <div className="slider-content" id="slider-mobile">
                {mobileProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              <button 
                className="slider-btn next" 
                onClick={() => scrollSlider("slider-mobile", "right")}
                style={{ height: "48px", width: "32px", opacity: 0.8 }}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
