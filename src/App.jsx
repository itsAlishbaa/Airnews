import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AirUniLoader from "./Components/AirUniLoader";
import Navbar from "./Components/Navbar";
import Footer from "./Components/Footer";
import ScrollToTop from "./Components/ScrollToTop";
import Homepage from "./pages/Homepage";
import Blog from "./pages/Blog";
import Cateogory from "./pages/Cateogory";
import CategoryPosts from "./pages/CategoryPosts";
import Contact from "./pages/Contact";
import BlogDetailPage from "./Components/BlogDetailPage";
import NewsPage from "./Components/NewsPage";
import Admin from "./pages/Admin";
import CreatePost from "./pages/CreatePost";
import { API_BASE_URL } from "./lib/api";

export default function App() {
  const [showLoader, setShowLoader] = useState(true);
  const [isAdmin, setIsAdmin] = useState(
    Boolean(sessionStorage.getItem("au_admin_pass"))
  );
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch(`${API_BASE_URL}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
      if (res.ok) {
        sessionStorage.setItem("au_admin_pass", passwordInput);
        setIsAdmin(true);
        setShowAdminModal(false);
        setPasswordInput("");
      } else {
        setAuthError("Invalid Administrator Password! (Hint: airuni2026)");
      }
    } catch {
      setAuthError("Backend server not reachable.");
    }
  };

  const handleLogoutAdmin = () => {
    sessionStorage.removeItem("au_admin_pass");
    setIsAdmin(false);
  };

  return (
    <BrowserRouter>
      <ScrollToTop />
      {showLoader && <AirUniLoader onFinish={() => setShowLoader(false)} />}

      <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
        <Navbar
          isAdmin={isAdmin}
          onOpenAdminModal={() => setShowAdminModal(true)}
          onLogoutAdmin={handleLogoutAdmin}
        />

        <div className="flex-1">
          <Routes>
            <Route path="/" element={<Homepage isAdmin={isAdmin} />} />
            <Route path="/news" element={<NewsPage isAdmin={isAdmin} />} />
            <Route path="/blogs" element={<Blog isAdmin={isAdmin} />} />
            <Route path="/category" element={<Cateogory isAdmin={isAdmin} />} />
            <Route path="/category/:name" element={<CategoryPosts isAdmin={isAdmin} />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/post/:id" element={<BlogDetailPage />} />
            <Route path="/blog/:id" element={<BlogDetailPage />} />
            <Route path="/admin" element={<Admin isAdmin={isAdmin} />} />
            <Route path="/create" element={<CreatePost isAdmin={isAdmin} />} />
          </Routes>
        </div>

        <Footer />
      </div>

      {/* Administrator Password Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <h2 className="text-lg font-black text-gray-900 mb-1">
              Administrator Access
            </h2>
            <p className="text-xs text-gray-500 mb-4">
              Enter Air University Admin Password to publish posts, delete content, or export drive backups.
            </p>
            <form onSubmit={handleAdminLogin} className="space-y-3">
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter Admin Password"
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-red-600"
                autoFocus
              />
              {authError && (
                <p className="text-xs text-red-600 font-semibold">{authError}</p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-[#ff0000] hover:bg-red-700 text-white rounded-lg"
                >
                  Unlock Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </BrowserRouter>
  );
}