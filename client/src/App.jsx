import { Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import RequireAuth from "./components/RequireAuth";
import AuthPage from "./pages/AuthPage";
import FavoritesPage from "./pages/FavoritesPage";
import HomePage from "./pages/HomePage";
import ListingDetailsPage from "./pages/ListingDetailsPage";
import ListingFormPage from "./pages/ListingFormPage";
import MyListingsPage from "./pages/MyListingsPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/signin" element={<AuthPage mode="signin" />} />
        <Route path="/listings/new" element={<RequireAuth><ListingFormPage /></RequireAuth>} />
        <Route path="/listings/:id/edit" element={<RequireAuth><ListingFormPage /></RequireAuth>} />
        <Route path="/listings/:id" element={<ListingDetailsPage />} />
        <Route path="/my-listings" element={<RequireAuth><MyListingsPage /></RequireAuth>} />
        <Route path="/favorites" element={<RequireAuth><FavoritesPage /></RequireAuth>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
