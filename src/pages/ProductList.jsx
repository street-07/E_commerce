import React, { useContext, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import ProductCard from "../components/ProductCard";
import CategoryBar from "../components/CategoryBar";
import { SlidersHorizontal, Trash2, Frown } from "lucide-react";

export default function ProductList() {
  const { products } = useContext(AppContext);
  const [searchParams, setSearchParams] = useSearchParams();

  // Search parameters
  const categoryParam = searchParams.get("category") || "";
  const searchParam = searchParams.get("search") || "";

  // Filtering states
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [minRating, setMinRating] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  // Reset page when category or search changes
  useEffect(() => {
    setCurrentPage(1);
    setSelectedBrands([]);
    setMinPrice("");
    setMaxPrice("");
    setMinRating("");
  }, [categoryParam, searchParam]);

  // Extract unique brands present in current category to populate filters
  const availableBrands = [...new Set(
    products
      .filter(p => !categoryParam || p.category === categoryParam)
      .map(p => p.brand)
  )];

  const handleBrandChange = (brand) => {
    setSelectedBrands(prev =>
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    setSelectedBrands([]);
    setMinRating("");
    setSortBy("newest");
    setCurrentPage(1);
  };

  // Apply filters in Memory
  let filteredProducts = products.filter(product => {
    // 1. Category Filter
    if (categoryParam && product.category !== categoryParam) return false;

    // 2. Search Keyword Filter
    if (searchParam) {
      const query = searchParam.toLowerCase();
      const matchesTitle = product.title.toLowerCase().includes(query);
      const matchesDesc = product.description.toLowerCase().includes(query);
      const matchesBrand = product.brand.toLowerCase().includes(query);
      if (!matchesTitle && !matchesDesc && !matchesBrand) return false;
    }

    // 3. Price Filter
    const discPrice = product.price * (1 - product.discountPercentage / 100);
    if (minPrice && discPrice < Number(minPrice)) return false;
    if (maxPrice && discPrice > Number(maxPrice)) return false;

    // 4. Brand Filter
    if (selectedBrands.length > 0 && !selectedBrands.includes(product.brand)) return false;

    // 5. Rating Filter
    if (minRating && product.rating < Number(minRating)) return false;

    return true;
  });

  // Apply Sorting
  if (sortBy === "priceAsc") {
    filteredProducts.sort((a, b) => {
      const aPrice = a.price * (1 - a.discountPercentage / 100);
      const bPrice = b.price * (1 - b.discountPercentage / 100);
      return aPrice - bPrice;
    });
  } else if (sortBy === "priceDesc") {
    filteredProducts.sort((a, b) => {
      const aPrice = a.price * (1 - a.discountPercentage / 100);
      const bPrice = b.price * (1 - b.discountPercentage / 100);
      return bPrice - aPrice;
    });
  } else if (sortBy === "ratingDesc") {
    filteredProducts.sort((a, b) => b.rating - a.rating);
  } else {
    // default/newest
    filteredProducts.sort((a, b) => b._id.localeCompare(a._id));
  }

  // Pagination Variables
  const itemsPerPage = 8;
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const paginatedProducts = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div style={{ paddingBottom: "40px" }}>
      <CategoryBar />
      
      <div className="container product-list-page animate-fade-in">
        
        {/* Left Side: Filter Column */}
        <aside className="filters-sidebar">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontWeight: "700", display: "flex", alignItems: "center", gap: "6px" }}>
              <SlidersHorizontal size={16} /> Filters
            </span>
            <button className="clear-filter-btn" onClick={clearAllFilters}>
              CLEAR ALL
            </button>
          </div>

          {/* Brand Filter */}
          {availableBrands.length > 0 && (
            <div>
              <h3 className="filter-section-title">Brand</h3>
              <div className="filter-group">
                {availableBrands.map((brand, idx) => (
                  <label key={idx} className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => handleBrandChange(brand)}
                    />
                    {brand}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Price Range Filter */}
          <div>
            <h3 className="filter-section-title">Price</h3>
            <div className="price-range-inputs">
              <input
                type="number"
                placeholder="Min ₹"
                className="price-input-box"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setCurrentPage(1);
                }}
              />
              <span style={{ color: "var(--text-muted)" }}>to</span>
              <input
                type="number"
                placeholder="Max ₹"
                className="price-input-box"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>

          {/* Rating Filter */}
          <div>
            <h3 className="filter-section-title">Customer Ratings</h3>
            <div className="filter-group">
              {[4, 3, 2].map((stars) => (
                <label key={stars} className="filter-checkbox">
                  <input
                    type="radio"
                    name="rating-filter"
                    checked={Number(minRating) === stars}
                    onChange={() => {
                      setMinRating(stars);
                      setCurrentPage(1);
                    }}
                  />
                  {stars}★ & above
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Side: Product Catalog Grid */}
        <section className="products-grid-section">
          
          {/* Sorting Ribbon Header */}
          <div className="sorting-ribbon">
            <span className="sort-label">Sort By</span>
            <span 
              className={`sort-option ${sortBy === "newest" ? "active" : ""}`}
              onClick={() => setSortBy("newest")}
            >
              Newest First
            </span>
            <span 
              className={`sort-option ${sortBy === "priceAsc" ? "active" : ""}`}
              onClick={() => setSortBy("priceAsc")}
            >
              Price -- Low to High
            </span>
            <span 
              className={`sort-option ${sortBy === "priceDesc" ? "active" : ""}`}
              onClick={() => setSortBy("priceDesc")}
            >
              Price -- High to Low
            </span>
            <span 
              className={`sort-option ${sortBy === "ratingDesc" ? "active" : ""}`}
              onClick={() => setSortBy("ratingDesc")}
            >
              Popularity (Rating)
            </span>
          </div>

          {/* Catalog Count */}
          <p style={{ fontSize: "14px", color: "var(--text-muted)", marginBottom: "16px", fontWeight: "600" }}>
            Showing {filteredProducts.length} products 
            {searchParam && ` for "${searchParam}"`}
            {categoryParam && ` in "${categoryParam}"`}
          </p>

          {/* Grid Render */}
          {paginatedProducts.length > 0 ? (
            <>
              <div className="products-grid">
                {paginatedProducts.map(product => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="pagination-container">
                  <button
                    className="page-btn"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => prev - 1)}
                  >
                    Previous
                  </button>
                  
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(page => (
                    <button
                      key={page}
                      className={`page-btn ${currentPage === page ? "active" : ""}`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    className="page-btn"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => prev + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div 
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "80px 0",
                gap: "16px",
                color: "var(--text-muted)"
              }}
            >
              <Frown size={64} strokeWidth={1.5} />
              <h3 style={{ color: "var(--text-dark)", fontWeight: "600" }}>No matching products found</h3>
              <p style={{ fontSize: "14px", textAlign: "center", maxWidth: "400px" }}>
                Try adjusting your filters or search keywords to find what you are looking for.
              </p>
              <button 
                className="view-all-btn" 
                onClick={clearAllFilters}
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <Trash2 size={16} />
                Reset Filters
              </button>
            </div>
          )}

        </section>

      </div>
    </div>
  );
}
