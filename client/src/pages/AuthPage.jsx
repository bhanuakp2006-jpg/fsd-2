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
      <section className="auth-form-wrap">
        <div className="auth-form">
          <h2>{isSignup ? "Create an account" : "Sign in"}</h2>
          <p className="auth-intro">{isSignup ? "Use your college email to get started." : "Enter your account details."}</p>
          <form onSubmit={submit}>
            {isSignup && <label className="form-field">Your name<input required minLength="2" maxLength="60" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Alex Morgan" /></label>}
            <label className="form-field">College email<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@college.edu" /></label>
            <label className="form-field">Password<input required type="password" minLength="8" maxLength="72" autoComplete={isSignup ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isSignup ? "At least 8 characters" : "Your password"} /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button auth-submit" disabled={busy}>{busy ? "Please wait..." : isSignup ? "Create account" : "Sign in"}</button>
          </form>
          <p className="auth-switch">{isSignup ? "Already have an account?" : "Need an account?"} <Link to={isSignup ? "/signin" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link></p>
        </div>
      </section>
    </main>
  );
}
