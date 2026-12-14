
import { Search, SlidersHorizontal } from "lucide-react";
import { brands, conditions } from "../data/products";

export default function Filters({
  search,
  setSearch,
  brand,
  setBrand,
  condition,
  setCondition,
  maxPrice,
  setMaxPrice,
  sort,
  setSort,
  onReset
}) {
  return (
    <aside className="filter-panel">
      <div className="filter-heading">
        <h3><SlidersHorizontal size={20} /> Filters</h3>
        <button className="reset-btn" onClick={onReset}>
          Reset All
        </button>
      </div>

      <div className="filter-group">
        <label htmlFor="search">Search Smartphones</label>
        <div className="search-box">
          <Search size={18} />
          <input
            id="search"
            type="search"
            placeholder="Search phones..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="filter-group">
        <label htmlFor="brand">Brand</label>
        <select
          id="brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
        >
          {brands.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="condition">Condition</label>
        <select
          id="condition"
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
        >
          {conditions.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="price">
          Maximum Price: ₹{maxPrice.toLocaleString("en-IN")}
        </label>

        <input
          id="price"
          type="range"
          min="10000"
          max="100000"
          step="1000"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
        />

        <div className="range-labels">
          <span>₹10,000</span>
          <span>₹1,00,000</span>
        </div>
      </div>

      <div className="filter-group">
        <label htmlFor="sort">Sort By</label>
        <select
          id="sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="featured">Featured</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="battery">Best Battery Health</option>
          <option value="discount">Highest Discount</option>
        </select>
      </div>
    </aside>
  );
}
