import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Header() {
  const { user, startupError, signOut } = useAuth();
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function submitSearch(event) {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/?search=${encodeURIComponent(query)}` : "/");
  }

  async function handleSignOut() {
    setError("");
    try {
      await signOut();
      navigate("/");
    } catch (problem) {
      setError(problem.message);
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="Campus Cart home">
            <span className="brand-mark">c</span>
            <span>campus<span className="brand-light">cart</span></span>
          </Link>
          <form className="header-search" onSubmit={submitSearch}>
            <span aria-hidden="true">⌕</span>
            <input
              aria-label="Search listings"
              placeholder="Find something on campus..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button type="submit" className="search-submit">Search</button>
          </form>
          <nav className="header-nav" aria-label="Main navigation">
            {user ? (
              <>
                <Link className="nav-link" to="/my-listings">My listings</Link>
                <Link className="nav-link" to="/favorites">Saved</Link>
                <button className="nav-link nav-button" onClick={handleSignOut}>Sign out</button>
                <Link className="button button-small" to="/listings/new">＋ Post an item</Link>
              </>
            ) : (
              <>
                <Link className="nav-link" to="/signin">Sign in</Link>
                <Link className="button button-small" to="/listings/new">＋ Post an item</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      {(error || startupError) && <div className="header-error" role="alert">{error || `Could not check your sign-in: ${startupError}`}</div>}
    </>
  );
}
