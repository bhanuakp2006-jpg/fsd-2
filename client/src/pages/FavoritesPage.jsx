import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import ListingCard from "../components/ListingCard";
import Loading from "../components/Loading";

export default function FavoritesPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/listings/me/favorites")
      .then((data) => setListings(data.listings))
      .catch((problem) => setError(problem.message))
      .finally(() => setLoading(false));
  }, []);

  function removeFavorite(id, isFavorite) {
    if (!isFavorite) setListings((current) => current.filter((listing) => listing._id !== id));
  }

  return (
    <main className="page-shell collection-page">
      <div className="collection-heading"><div><span className="eyebrow">THE ONES YOU'RE THINKING ABOUT</span><h1>Saved finds.</h1><p>A little shortlist of things you like.</p></div></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <Loading label="Gathering your saved finds..." /> : listings.length ? (
        <div className="listing-grid">{listings.map((listing) => <ListingCard key={listing._id} listing={listing} user={user} isFavorite onFavoriteChange={removeFavorite} />)}</div>
      ) : <div className="state-card empty-state"><span className="empty-illustration">♡</span><h3>Save a spot for a good find.</h3><p>Tap the little heart on anything you like, and it'll be waiting here.</p><Link className="button" to="/">Explore the marketplace →</Link></div>}
    </main>
  );
}
