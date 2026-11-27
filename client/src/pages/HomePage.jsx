import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import ListingCard from "../components/ListingCard";
import Loading from "../components/Loading";

const categories = ["All", "Books", "Electronics", "Furniture", "Clothing", "Other"];

export default function HomePage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [favoritesError, setFavoritesError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") || "");
  const selectedCategory = params.get("category") || "All";
  const search = params.get("search") || "";

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    api(`/listings?${params.toString()}`)
      .then((data) => { if (active) setListings(data.listings); })
      .catch((problem) => { if (active) setError(problem.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [params]);

  useEffect(() => {
    if (!user) {
      setFavoriteIds(new Set());
      setFavoritesError("");
      return;
    }
    setFavoritesError("");
    api("/listings/me/favorites")
      .then((data) => setFavoriteIds(new Set(data.listings.map((listing) => listing._id))))
      .catch((problem) => {
        setFavoriteIds(new Set());
        setFavoritesError(problem.message);
      });
  }, [user]);

  function updateParam(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  function applyPrice(event) {
    event.preventDefault();
    const next = new URLSearchParams(params);
    if (minPrice) next.set("minPrice", minPrice);
    else next.delete("minPrice");
    if (maxPrice) next.set("maxPrice", maxPrice);
    else next.delete("maxPrice");
    setParams(next);
  }

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">STUDENT MARKETPLACE</span>
          <h1>Buy and sell<br /><span>around campus.</span></h1>
          <p>Find books, furniture, electronics, and everyday essentials from students near you.</p>
          <div className="hero-actions">
            <a className="button" href="#browse">Browse listings</a>
            <Link className="hero-secondary" to={user ? "/listings/new" : "/signup"}>Sell an item <span>→</span></Link>
          </div>
        </div>
      </section>

      <main className="marketplace-section" id="browse">
        <div className="section-heading">
          <div>
            <span className="eyebrow">AVAILABLE LISTINGS</span>
            <h2>{search ? `Results for "${search}"` : "Browse campus listings"}</h2>
          </div>
          <p className="section-description">Items listed by other students.</p>
        </div>
        <div className="browse-layout">
          <aside className="filters">
            <h3>Browse by</h3>
            <div className="filter-group">
              <span className="filter-title">Categories</span>
              {categories.map((category) => (
                <button
                  className={`category-filter ${selectedCategory === category ? "active" : ""}`}
                  key={category}
                  onClick={() => updateParam("category", category === "All" ? "" : category)}
                >
                  <span>{category}</span>
                  {selectedCategory === category && <span>↗</span>}
                </button>
              ))}
            </div>
            <form className="filter-group price-filter" onSubmit={applyPrice}>
              <span className="filter-title">Price range</span>
              <div className="price-inputs">
                <label><span>$</span><input aria-label="Minimum price" type="number" min="0" placeholder="Min" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} /></label>
                <span className="price-dash">—</span>
                <label><span>$</span><input aria-label="Maximum price" type="number" min="0" placeholder="Max" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} /></label>
              </div>
              <button className="filter-apply" type="submit">Apply price</button>
            </form>
          </aside>
          <section className="listing-results" aria-label="Marketplace listings">
            {favoritesError && <p className="form-error" role="alert">Your saved items couldn't be loaded: {favoritesError}</p>}
            <div className="results-toolbar">
              <span><strong>{loading ? "…" : listings.length}</strong> {listings.length === 1 ? "listing" : "listings"}</span>
            </div>
            {loading ? <Loading label="Loading listings..." /> : error ? (
              <div className="state-card error-state"><span>Could not load listings</span><p>{error}</p><button className="button" onClick={() => setParams(new URLSearchParams(params))}>Try again</button></div>
            ) : listings.length ? (
              <div className="listing-grid">
                {listings.map((listing) => <ListingCard key={listing._id} listing={listing} user={user} isFavorite={favoriteIds.has(listing._id)} onFavoriteChange={(id, saved) => setFavoriteIds((current) => { const next = new Set(current); if (saved) next.add(id); else next.delete(id); return next; })} />)}
              </div>
            ) : (
              <div className="state-card empty-state"><h3>No listings found</h3><p>Try a different search or category.</p><button className="text-button" onClick={() => { setParams(new URLSearchParams()); setMinPrice(""); setMaxPrice(""); }}>Clear filters</button></div>
            )}
          </section>
        </div>
      </main>
      <footer className="site-footer"><Link className="brand" to="/"><span className="brand-mark">c</span><span>campus<span className="brand-light">cart</span></span></Link><span>Student marketplace</span></footer>
    </>
  );
}
