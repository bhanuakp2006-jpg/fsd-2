import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";
import Loading from "./Loading";

export default function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading label="Checking your session..." />;
  if (!user) return <Navigate to="/signin" replace state={{ from: location }} />;
  return children;
}
