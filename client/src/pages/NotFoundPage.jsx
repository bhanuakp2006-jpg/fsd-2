import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return <main className="not-found"><span className="not-found-mark">404</span><h1>Page not found</h1><p>The page you requested does not exist.</p><Link to="/" className="button">Back to listings</Link></main>;
}
