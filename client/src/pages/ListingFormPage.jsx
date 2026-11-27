import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import Loading from "../components/Loading";
import { listingImage } from "../components/ListingCard";

const initialForm = { title: "", description: "", price: "", category: "Other", condition: "Good", imageUrl: "" };

export default function ListingFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const { user, loading: authLoading } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(editing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!editing) return;
    api(`/listings/${id}`)
      .then(({ listing }) => {
        if (listing.seller?._id !== user?.id) {
          setError("You can only edit your own listings.");
          return;
        }
        setForm({
          title: listing.title,
          description: listing.description,
          price: listing.price,
          category: listing.category,
          condition: listing.condition,
          imageUrl: listing.imageUrl || "",
        });
      })
      .catch((problem) => setError(problem.message))
      .finally(() => setLoading(false));
  }, [editing, id, user?.id]);

  if (authLoading || loading) return <Loading label="Getting your listing ready..." />;
  if (!user) return null;

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api(editing ? `/listings/${id}` : "/listings", {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(form),
      });
      navigate(`/listings/${data.listing._id}`);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-shell form-page">
      <Link className="back-link" to={editing ? `/listings/${id}` : "/"}>← Go back</Link>
      <div className="form-page-heading"><span className="eyebrow">{editing ? "GIVE YOUR LISTING A TUNE-UP" : "MAKE SOMEONE'S DAY"}</span><h1>{editing ? "Update your listing." : "List a good find."}</h1><p>Good photos and honest details help your item find the right person.</p></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="listing-form-layout">
        <form className="listing-form" onSubmit={submit}>
          <label className="form-field">What are you selling?<input required minLength="3" maxLength="100" name="title" value={form.title} onChange={change} placeholder="e.g. Desk lamp in great shape" /></label>
          <label className="form-field">Tell us a little more<textarea required minLength="10" maxLength="2000" rows="5" name="description" value={form.description} onChange={change} placeholder="Share the details someone would want to know..." /></label>
          <div className="form-row">
            <label className="form-field">Price ($)<input required type="number" min="0" max="1000000" step="0.01" name="price" value={form.price} onChange={change} placeholder="0.00" /></label>
            <label className="form-field">Category<select name="category" value={form.category} onChange={change}><option>Books</option><option>Electronics</option><option>Furniture</option><option>Clothing</option><option>Other</option></select></label>
          </div>
          <label className="form-field">Item condition<select name="condition" value={form.condition} onChange={change}><option>New</option><option>Like new</option><option>Good</option><option>Fair</option></select></label>
          <label className="form-field">Photo link <span className="optional-label">optional</span><input type="url" maxLength="1000" name="imageUrl" value={form.imageUrl} onChange={change} placeholder="https://..." /><span className="field-hint">Paste a public image URL. We’ll use a category photo if you leave this blank.</span></label>
          <button className="button form-submit" disabled={busy}>{busy ? "Saving your listing..." : editing ? "Save changes  →" : "Post my item  →"}</button>
        </form>
        <aside className="listing-preview">
          <span className="preview-label">A LITTLE PREVIEW</span>
          <div className="preview-card">
            <img src={form.imageUrl || listingImage({ category: form.category })} alt="" />
            <div className="preview-card-body"><span className="condition-label">{form.condition}</span><p>{form.title || "Your item title"}</p><strong>${Number(form.price || 0).toLocaleString()}</strong></div>
          </div>
          <p className="preview-tip">✳ A clear photo and a friendly description go a long way.</p>
        </aside>
      </div>
    </main>
  );
}
