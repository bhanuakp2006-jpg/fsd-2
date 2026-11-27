import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const { user, signIn, signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (isSignup) await signUp(name, email, password);
      else await signIn(email, password);
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <span className="eyebrow"><span className="eyebrow-dot" /> YOUR CAMPUS, YOUR MARKETPLACE</span>
        <h1>Make room<br />for <em>good finds.</em></h1>
        <p>Meet the student marketplace for the things that make campus feel like yours.</p>
        <div className="auth-visual-image"><img src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1100&q=85" alt="Students walking through a college campus" /></div>
        <span className="auth-visual-caption">GOOD THINGS FIND GOOD HOMES ✳</span>
      </section>
      <section className="auth-form-wrap">
        <div className="auth-form">
          <span className="eyebrow">{isSignup ? "COME ON IN" : "GOOD TO SEE YOU"}</span>
          <h2>{isSignup ? "Join the campus." : "Welcome back."}</h2>
          <p className="auth-intro">{isSignup ? "Create your account and find your people (and their great stuff)." : "Sign in to pick up where you left off."}</p>
          <form onSubmit={submit}>
            {isSignup && <label className="form-field">Your name<input required minLength="2" maxLength="60" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Alex Morgan" /></label>}
            <label className="form-field">College email<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@college.edu" /></label>
            <label className="form-field">Password<input required type="password" minLength="8" maxLength="72" autoComplete={isSignup ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isSignup ? "At least 8 characters" : "Your password"} /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button auth-submit" disabled={busy}>{busy ? "One moment..." : isSignup ? "Create your account  →" : "Sign in  →"}</button>
          </form>
          <p className="auth-switch">{isSignup ? "Already part of the campus?" : "New to campuscart?"} <Link to={isSignup ? "/signin" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link></p>
          <p className="auth-footnote">By continuing, you're joining a student community built on good finds and good neighbors.</p>
        </div>
      </section>
    </main>
  );
}
