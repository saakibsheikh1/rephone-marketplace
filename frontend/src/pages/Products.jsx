
import { useState, useMemo, useContext } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchX } from "lucide-react";

import Filters from "../components/Filters";
import ProductCard from "../components/ProductCard";
import { getDiscount } from "../data/products";
import { InventoryContext } from "../context/inventory";

export default function Products({ onAddToCart }) {
  const { products } = useContext(InventoryContext);
  const [searchParams, setSearchParams] = useSearchParams();

  const brand = searchParams.get("brand") || "All Brands";

  const [search, setSearch] = useState("");
  const [condition, setCondition] = useState("All Conditions");
  const [maxPrice, setMaxPrice] = useState(100000);
  const [sort, setSort] = useState("featured");

  function setBrand(value) {
    setSearchParams(
      value === "All Brands" ? {} : { brand: value }
    );
  }

  function resetFilters() {
    setSearch("");
    setBrand("All Brands");
    setCondition("All Conditions");
    setMaxPrice(100000);
    setSort("featured");
  }

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        `${product.name} ${product.brand} ${product.storage}`
          .toLowerCase()
          .includes(query);

      const matchesBrand =
        brand === "All Brands" || product.brand === brand;

      const matchesCondition =
        condition === "All Conditions" ||
        product.condition === condition;

      return (
        matchesSearch &&
        matchesBrand &&
        matchesCondition &&
        product.price <= maxPrice
      );
    });

    switch (sort) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "battery":
        result.sort((a, b) => b.batteryHealth - a.batteryHealth);
        break;

      case "discount":
        result.sort(
          (a, b) =>
            getDiscount(b.price, b.originalPrice) -
            getDiscount(a.price, a.originalPrice)
        );
        break;

      default:
        break;
    }

    return result;
  }, [products, search, brand, condition, maxPrice, sort]);

  return (
    <main>
      <section className="page-banner">
        <div className="container">
          <span className="eyebrow">SMARTER SHOPPING</span>
          <h1>Shop Refurbished Smartphones</h1>
          <p>Find your next smartphone at a smarter price.</p>
        </div>
      </section>

      <section className="container catalogue-layout">
        <Filters
          search={search}
          setSearch={setSearch}
          brand={brand}
          setBrand={setBrand}
          condition={condition}
          setCondition={setCondition}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          sort={sort}
          setSort={setSort}
          onReset={resetFilters}
        />

        <div className="catalogue-content">
          <div className="results-heading">
            <h2>
              {brand === "All Brands" ? "All Smartphones" : brand}
            </h2>
            <p>{filteredProducts.length} products found</p>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="catalogue-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <SearchX size={55} />
              <h2>No smartphones found</h2>
              <p>Try changing your search or filters.</p>
              <button
                className="btn btn-primary"
                onClick={resetFilters}
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

