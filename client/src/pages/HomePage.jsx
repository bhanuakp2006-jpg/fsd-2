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
          <span className="eyebrow"><span className="eyebrow-dot" /> THE STUDENT-TO-STUDENT MARKETPLACE</span>
          <h1>Good finds.<br /><span>Good people.</span></h1>
          <p>Find your next campus essential, or pass yours along to someone who needs it.</p>
          <div className="hero-actions">
            <a className="button" href="#browse">Explore the marketplace <span>↘</span></a>
            <Link className="hero-secondary" to={user ? "/listings/new" : "/signup"}>Have something to sell? <span>Post it →</span></Link>
          </div>
          <div className="hero-note"><span className="note-icon">✳</span> Made for campus life, one good deal at a time.</div>
        </div>
        <div className="hero-art" aria-label="A collection of student essentials">
          <div className="hero-sun" />
          <div className="hero-photo hero-photo-main">
            <img src="https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1000&q=85" alt="Books and coffee on a study desk" />
          </div>
          <div className="hero-photo hero-photo-small">
            <img src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=80" alt="Laptop ready for studying" />
          </div>
          <div className="hero-sticker">find<br />your<br /><strong>thing ↗</strong></div>
          <div className="hero-caption"><span className="caption-dot" /> A little less waste, a lot more campus.</div>
        </div>
      </section>

      <main className="marketplace-section" id="browse">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE GOOD STUFF, RIGHT HERE</span>
            <h2>{search ? `Results for “${search}”` : "Find your next favorite."}</h2>
          </div>
          <p className="section-description">Pre-loved essentials from people who get campus life.</p>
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
            <div className="filter-tip"><span>✦</span><p>Give good things a second life. Every find is a little win for your wallet and the planet.</p></div>
          </aside>
          <section className="listing-results" aria-label="Marketplace listings">
            {favoritesError && <p className="form-error" role="alert">Your saved items couldn't be loaded: {favoritesError}</p>}
            <div className="results-toolbar">
              <span><strong>{loading ? "…" : listings.length}</strong> {listings.length === 1 ? "good find" : "good finds"}</span>
              <span className="sort-label">Fresh on campus <span>✳</span></span>
            </div>
            {loading ? <Loading label="Finding good stuff..." /> : error ? (
              <div className="state-card error-state"><span>Oh, crumbs.</span><p>{error}</p><button className="button" onClick={() => setParams(new URLSearchParams(params))}>Try again</button></div>
            ) : listings.length ? (
              <div className="listing-grid">
                {listings.map((listing) => <ListingCard key={listing._id} listing={listing} user={user} isFavorite={favoriteIds.has(listing._id)} onFavoriteChange={(id, saved) => setFavoriteIds((current) => { const next = new Set(current); if (saved) next.add(id); else next.delete(id); return next; })} />)}
              </div>
            ) : (
              <div className="state-card empty-state"><span className="empty-illustration">✳</span><h3>No finds just yet.</h3><p>Try a different search or category. Your next favorite is out there.</p><button className="text-button" onClick={() => { setParams(new URLSearchParams()); setMinPrice(""); setMaxPrice(""); }}>Clear all filters →</button></div>
            )}
          </section>
        </div>
      </main>
      <section className="sell-banner">
        <div><span className="eyebrow">YOUR CLOSET CALLED</span><h2>Someone on campus<br />is looking for that.</h2><p>List it in a minute. Make someone's day (and your coffee fund).</p></div>
        <Link to={user ? "/listings/new" : "/signup"} className="button button-light">Post your first item <span>↗</span></Link>
        <span className="banner-sparkle">✳</span>
      </section>
      <footer className="site-footer"><Link className="brand" to="/"><span className="brand-mark">c</span><span>campus<span className="brand-light">cart</span></span></Link><span>A little marketplace with a lot of campus spirit.</span><span>Made for students, by students <span className="footer-heart">♥</span></span></footer>
    </>
  );
}
