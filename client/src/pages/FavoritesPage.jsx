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
      <div className="collection-heading"><div><h1>Saved listings</h1><p>Items you have saved for later.</p></div></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <Loading label="Gathering your saved finds..." /> : listings.length ? (
        <div className="listing-grid">{listings.map((listing) => <ListingCard key={listing._id} listing={listing} user={user} isFavorite onFavoriteChange={removeFavorite} />)}</div>
      ) : <div className="state-card empty-state"><h3>No saved listings</h3><p>Save an item to find it here later.</p><Link className="button" to="/">Browse listings</Link></div>}
    </main>
  );
}
