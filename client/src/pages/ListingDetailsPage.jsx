import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { listingImage } from "../components/ListingCard";
import Loading from "../components/Loading";

export default function ListingDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    api(`/listings/${id}`)
      .then((data) => { if (active) setListing(data.listing); })
      .catch((problem) => { if (active) setError(problem.message); })
      .finally(() => { if (active) setLoading(false); });
    if (user) {
      api("/listings/me/favorites")
        .then((data) => { if (active) setIsFavorite(data.listings.some((item) => item._id === id)); })
        .catch((problem) => { if (active) setError(problem.message); });
    } else {
      setIsFavorite(false);
    }
    return () => { active = false; };
  }, [id, user]);

  async function toggleFavorite() {
    if (!user) return navigate("/signin");
    setError("");
    try {
      const data = await api(`/listings/${id}/favorite`, { method: "PUT" });
      setIsFavorite(data.isFavorite);
    } catch (problem) {
      setError(problem.message);
    }
  }

  if (loading) return <Loading label="Opening this good find..." />;
  if (error && !listing) return <main className="page-shell"><div className="state-card error-state"><h2>We couldn't find that item.</h2><p>{error}</p><Link className="button" to="/">Back to browsing</Link></div></main>;
  if (!listing) return null;
  const isOwner = user && user.id === listing.seller?._id;

  return (
    <main className="page-shell details-page">
      <Link className="back-link" to="/">← Back to the marketplace</Link>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="details-layout">
        <div className="details-image-wrap">
          <img src={listingImage(listing)} alt={listing.title} className="details-image" />
          {listing.isSold && <span className="sold-badge details-sold">Sold</span>}
        </div>
        <section className="details-content">
          <div className="details-meta"><span className="image-tag static-tag">{listing.category}</span><span>{listing.condition} condition</span></div>
          <h1>{listing.title}</h1>
          <p className="details-price">${Number(listing.price).toLocaleString()}</p>
          <p className="details-description">{listing.description}</p>
          <div className="seller-panel">
            <span className="seller-avatar seller-avatar-large">{listing.seller?.name?.slice(0, 1).toUpperCase() || "S"}</span>
            <div><span className="seller-label">Your campus neighbor</span><strong>{listing.seller?.name || "Campus seller"}</strong></div>
            <span className="seller-date">Posted {new Date(listing.createdAt).toLocaleDateString()}</span>
          </div>
          {!listing.isSold && (
            <a className="button contact-button" href={`mailto:${listing.seller?.email}?subject=${encodeURIComponent(`I'm interested in ${listing.title}`)}`}>
              ✉ &nbsp; Contact seller
            </a>
          )}
          {!isOwner && <button className="button button-outline favorite-action" onClick={toggleFavorite}>{isFavorite ? "♥  Saved to favorites" : "♡  Save this find"}</button>}
          {isOwner && <div className="owner-actions"><Link className="button button-outline" to={`/listings/${listing._id}/edit`}>Edit listing</Link><Link className="text-button" to="/my-listings">Manage my listings →</Link></div>}
          <p className="details-note">A good deal starts with a good conversation. Arrange to meet somewhere public on campus.</p>
        </section>
      </div>
    </main>
  );
}
