import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";

const fallbackImages = {
  Books: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80",
  Electronics: "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80",
  Furniture: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80",
  Clothing: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80",
  Other: "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=800&q=80",
};

export function listingImage(listing) {
  return listing.imageUrl || fallbackImages[listing.category] || fallbackImages.Other;
}

export default function ListingCard({ listing, isFavorite = false, onFavoriteChange, user }) {
  const [favorite, setFavorite] = useState(isFavorite);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function toggleFavorite(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      navigate("/signin");
      return;
    }
    setError("");
    try {
      const data = await api(`/listings/${listing._id}/favorite`, { method: "PUT" });
      setFavorite(data.isFavorite);
      if (onFavoriteChange) onFavoriteChange(listing._id, data.isFavorite);
    } catch (problem) {
      setError(problem.message);
    }
  }

  return (
    <article className="listing-card">
      <Link to={`/listings/${listing._id}`} className="listing-image-wrap">
        <img src={listingImage(listing)} alt={listing.title} className="listing-image" />
        <span className="image-tag">{listing.category}</span>
        {listing.isSold && <span className="sold-badge">Sold</span>}
      </Link>
      <button
        className={`favorite-button ${favorite ? "is-favorite" : ""}`}
        aria-label={favorite ? "Remove from saved listings" : "Save listing"}
        aria-pressed={favorite}
        onClick={toggleFavorite}
      >
        {favorite ? "♥" : "♡"}
      </button>
      <div className="listing-card-body">
        <div className="listing-card-top">
          <span className="condition-label">{listing.condition}</span>
          <span className="listing-price">${Number(listing.price).toLocaleString()}</span>
        </div>
        <Link className="listing-title" to={`/listings/${listing._id}`}>{listing.title}</Link>
        <div className="listing-card-footer">
          <span className="seller-avatar">{listing.seller?.name?.slice(0, 1).toUpperCase() || "S"}</span>
          <span>{listing.seller?.name || "Campus seller"}</span>
          <span className="posted-date">{new Date(listing.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
        </div>
        {error && <p className="inline-error">{error}</p>}
      </div>
    </article>
  );
}
