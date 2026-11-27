import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import ListingCard from "../components/ListingCard";
import Loading from "../components/Loading";

export default function MyListingsPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadListings() {
    setError("");
    try {
      const data = await api(`/listings?seller=${user.id}`);
      setListings(data.listings);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadListings(); }, [user.id]);

  async function removeListing(id) {
    if (!window.confirm("Delete this listing? This can't be undone.")) return;
    try {
      await api(`/listings/${id}`, { method: "DELETE" });
      setListings((current) => current.filter((listing) => listing._id !== id));
    } catch (problem) {
      setError(problem.message);
    }
  }

  async function toggleSold(listing) {
    try {
      const data = await api(`/listings/${listing._id}/sold`, {
        method: "PATCH",
        body: JSON.stringify({ isSold: !listing.isSold }),
      });
      setListings((current) => current.map((item) => item._id === listing._id ? data.listing : item));
    } catch (problem) {
      setError(problem.message);
    }
  }

  return (
    <main className="page-shell collection-page">
      <div className="collection-heading"><div><h1>My listings</h1><p>Manage items you have posted.</p></div><Link className="button" to="/listings/new">Post an item</Link></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <Loading label="Finding your listings..." /> : listings.length ? (
        <div className="listing-grid">
          {listings.map((listing) => (
            <div className="managed-listing" key={listing._id}>
              <ListingCard listing={listing} user={user} />
              <div className="managed-actions"><button className="text-button" onClick={() => toggleSold(listing)}>{listing.isSold ? "Mark as available" : "Mark as sold"}</button><Link className="text-button" to={`/listings/${listing._id}/edit`}>Edit</Link><button className="text-button delete-action" onClick={() => removeListing(listing._id)}>Delete</button></div>
            </div>
          ))}
        </div>
      ) : <div className="state-card empty-state"><h3>You have no listings</h3><p>Post an item for other students to see.</p><Link className="button" to="/listings/new">Post an item</Link></div>}
    </main>
  );
}
