import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return <main className="not-found"><span className="not-found-mark">404</span><span className="eyebrow">WELL, THIS IS AWKWARD</span><h1>This page wandered<br />off campus.</h1><p>Looks like the page you're after isn't here. Let's get you back to the good stuff.</p><Link to="/" className="button">Back to the marketplace →</Link></main>;
}
