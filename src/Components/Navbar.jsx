import { useState, useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiMenu,
  HiX,
  HiSearch,
  HiShieldCheck,
  HiHome,
  HiBookOpen,
  HiTag,
  HiMail,
  HiGlobeAlt,
  HiPlusCircle,
  HiDownload,
  HiLogout,
} from "react-icons/hi";
import { FcGoogle } from "react-icons/fc";
import { API_BASE_URL } from "../lib/api";

const GOOGLE_CLIENT_ID = "687019001877-323dsonobjg405njsa401g0j9dsie2h9.apps.googleusercontent.com";

const Navbar = ({ isAdmin = false, onOpenAdminModal, onLogoutAdmin }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Google authenticated user state (synced with comments)
  const [googleUser, setGoogleUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("airnews_google_user") || "null");
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const syncAuth = () => {
      try {
        setGoogleUser(JSON.parse(localStorage.getItem("airnews_google_user") || "null"));
      } catch {
        setGoogleUser(null);
      }
    };
    window.addEventListener("airnews-auth-change", syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("airnews-auth-change", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  // Load Google Identity Services script if not already loaded
  useEffect(() => {
    if (document.getElementById("google-gsi-script")) return;
    const script = document.createElement("script");
    script.id = "google-gsi-script";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  }, []);

  const handleGoogleSignIn = () => {
    if (!window.google || !window.google.accounts) {
      alert("Google Sign-In is still loading. Please try again in a second.");
      return;
    }

    setIsGoogleLoading(true);
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "openid email profile",
      prompt: "select_account",
      callback: async (tokenResponse) => {
        if (tokenResponse.error || !tokenResponse.access_token) {
          setIsGoogleLoading(false);
          return;
        }
        try {
          const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
          });
          const profile = await userInfoRes.json();

          const userObj = {
            name: profile.name || profile.email.split("@")[0],
            email: profile.email,
            picture: profile.picture || "",
          };

          localStorage.setItem("airnews_google_user", JSON.stringify(userObj));
          setGoogleUser(userObj);
          window.dispatchEvent(new Event("airnews-auth-change"));
        } catch (err) {
          console.error("Google profile fetch error:", err);
        } finally {
          setIsGoogleLoading(false);
        }
      },
    });

    tokenClient.requestAccessToken();
  };

  const handleGoogleLogout = () => {
    localStorage.removeItem("airnews_google_user");
    setGoogleUser(null);
    window.dispatchEvent(new Event("airnews-auth-change"));
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect();
    }
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (searchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [searchOpen]);

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);
  const toggleSearch = () => setSearchOpen(!searchOpen);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/category?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const handleDownloadBackup = async () => {
    const pass = sessionStorage.getItem("au_admin_pass");
    try {
      const res = await fetch(`${API_BASE_URL}/admin/backup`, {
        headers: { "x-admin-password": pass },
      });
      if (!res.ok) return alert("Backup failed. Please re-login as Administrator.");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `AirNews_Drive_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
    } catch {
      alert("Could not connect to server for backup.");
    }
  };

  const navItems = [
    { name: "Home", path: "/", icon: HiHome },
    { name: "Updates", path: "/news", icon: HiGlobeAlt },
    { name: "Blogs", path: "/blogs", icon: HiBookOpen },
    { name: "Category", path: "/category", icon: HiTag },
    { name: "Contact", path: "/contact", icon: HiMail },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
    exit: { opacity: 0, transition: { duration: 0.2 } },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
    exit: { y: 20, opacity: 0 },
  };

  const searchBarVariants = {
    hidden: { height: 0, opacity: 0 },
    visible: { height: "auto", opacity: 1, transition: { duration: 0.3 } },
    exit: { height: 0, opacity: 0, transition: { duration: 0.2 } },
  };

  return (
    <nav
      className={`sticky top-0 z-50 transition-all duration-300 ${scrolled
        ? "bg-white/80 backdrop-blur-md shadow-lg"
        : "bg-white shadow-md"
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <NavLink to="/" className="flex items-center space-x-2 group">
            <motion.div
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.6, type: "spring" }}
              className="w-8 h-8 bg-[#ff0000] rounded-full flex items-center justify-center"
            >
              <span className="text-white font-bold text-sm">AU</span>
            </motion.div>
            <motion.span
              className="text-2xl font-extrabold text-black tracking-tight"
              whileHover={{ color: "#ff0000" }}
            >
              airnews
            </motion.span>
          </NavLink>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center justify-center flex-1 space-x-1">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `relative px-4 py-2 rounded-full text-sm font-medium uppercase tracking-wide transition-all duration-200 ${isActive
                    ? "text-white bg-[#ff0000] shadow-md"
                    : "text-black hover:bg-[#ff0000]/10 hover:text-[#ff0000]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="relative z-10">{item.name}</span>
                    {!isActive && (
                      <motion.span
                        className="absolute bottom-0 left-0 w-full h-1 bg-[#ff0000]"
                        initial={{ scaleX: 0 }}
                        whileHover={{ scaleX: 1 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Right side: Search + Google Sign In/Out + Student/Admin Controls */}
          <div className="flex items-center space-x-2.5">
            {/* Search Icon */}
            <button
              onClick={toggleSearch}
              className="text-black hover:text-[#ff0000] transition-colors p-2 rounded-full hover:bg-[#f1f1f1]"
              aria-label="Search"
            >
              <HiSearch className="h-5 w-5" />
            </button>

            {/* Google User Sign In / Logout Button (Desktop) */}
            {googleUser ? (
              <div className="hidden md:flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full pl-2 pr-3 py-1">
                {googleUser.picture ? (
                  <img
                    src={googleUser.picture}
                    alt={googleUser.name}
                    className="w-6 h-6 rounded-full object-cover border border-gray-300"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-red-100 text-[#ff0000] font-bold text-[10px] flex items-center justify-center uppercase">
                    {googleUser.name?.slice(0, 2) || "AU"}
                  </div>
                )}
                <span className="text-xs font-bold text-gray-800 max-w-[90px] truncate">
                  {googleUser.name}
                </span>
                <button
                  type="button"
                  onClick={handleGoogleLogout}
                  className="text-xs font-bold text-[#ff0000] hover:underline ml-1"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isGoogleLoading}
                className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-gray-800 border border-gray-300 shadow-sm hover:bg-gray-50 transition-all disabled:opacity-60"
              >
                <FcGoogle className="text-base" />
                <span>{isGoogleLoading ? "Signing in..." : "Sign in"}</span>
              </button>
            )}

            {isAdmin ? (
              <div className="hidden md:flex items-center gap-2">
                <NavLink
                  to="/admin"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#ff0000] text-white shadow-md hover:scale-105 transition-all"
                >
                  <HiPlusCircle className="text-base" />
                  Admin Panel
                </NavLink>
                <button
                  onClick={handleDownloadBackup}
                  title="Download Local Drive Backup (.json)"
                  className="flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-bold bg-black text-white hover:bg-gray-800 transition"
                >
                  <HiDownload className="text-sm" />
                  Backup
                </button>
                <button
                  onClick={onLogoutAdmin}
                  title="Exit Admin Mode (Switch to Student)"
                  className="p-2 rounded-full text-gray-700 hover:text-[#ff0000] hover:bg-[#f1f1f1] transition"
                >
                  <HiLogout className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAdminModal}
                className="hidden md:flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold bg-[#ff0000] text-white shadow-md hover:shadow-lg hover:scale-105 transition-all"
              >
                <HiShieldCheck className="text-lg" />
                Admin
              </button>
            )}

            {/* Mobile Hamburger */}
            <div className="md:hidden">
              <button
                onClick={toggleMenu}
                className="text-black focus:outline-none p-2 rounded-lg hover:bg-[#f1f1f1] transition-colors"
                aria-label="Toggle menu"
              >
                {isOpen ? <HiX className="h-6 w-6" /> : <HiMenu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            variants={searchBarVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute left-0 w-full bg-white shadow-lg border-t border-[#f1f1f1] overflow-hidden"
            style={{ top: "100%" }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-4">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search Air University articles, categories, or topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 px-4 py-2 border border-[#f1f1f1] rounded-full focus:outline-none focus:ring-2 focus:ring-[#ff0000] focus:border-transparent transition-shadow"
                />
                <button
                  type="submit"
                  className="text-white bg-[#ff0000] px-4 py-2 rounded-full font-semibold hover:bg-red-700 transition"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={toggleSearch}
                  className="text-black hover:text-[#ff0000] transition-colors p-2"
                >
                  <HiX className="h-6 w-6" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-white/95 backdrop-blur-sm shadow-xl absolute top-16 left-0 w-full h-screen border-t border-[#f1f1f1]"
          >
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="flex flex-col items-center justify-center h-full space-y-5 text-2xl px-4"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.name}
                    variants={itemVariants}
                    whileHover={{ scale: 1.08, color: "#ff0000" }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full max-w-xs"
                  >
                    <NavLink
                      to={item.path}
                      onClick={closeMenu}
                      className={({ isActive }) =>
                        `flex items-center justify-center gap-4 py-3 px-6 rounded-xl transition-all duration-200 ${isActive
                          ? "bg-[#ff0000] text-white shadow-lg"
                          : "text-black hover:bg-[#ff0000]/10"
                        }`
                      }
                    >
                      <Icon className="text-3xl" />
                      <span className="font-semibold">{item.name}</span>
                    </NavLink>
                  </motion.div>
                );
              })}

              {/* Google User Sign In / Logout Button (Mobile) */}
              {googleUser ? (
                <div className="flex items-center gap-3 bg-gray-100 px-5 py-2.5 rounded-full text-base">
                  {googleUser.picture && (
                    <img src={googleUser.picture} alt="" className="w-7 h-7 rounded-full" />
                  )}
                  <span className="font-bold text-gray-900 text-sm">{googleUser.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      handleGoogleLogout();
                      closeMenu();
                    }}
                    className="text-sm font-bold text-[#ff0000] underline ml-1"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    handleGoogleSignIn();
                  }}
                  className="bg-white text-gray-800 border border-gray-300 px-8 py-3 rounded-full text-lg font-bold shadow-md flex items-center gap-3"
                >
                  <FcGoogle className="text-2xl" />
                  <span>Sign in with Google</span>
                </button>
              )}

              {isAdmin ? (
                <div className="flex flex-col items-center gap-3 pt-2">
                  <NavLink
                    to="/admin"
                    onClick={closeMenu}
                    className="bg-[#ff0000] text-white px-8 py-3 rounded-full text-lg font-bold shadow-lg flex items-center gap-2"
                  >
                    <HiPlusCircle /> Admin Panel
                  </NavLink>
                  <button
                    onClick={() => {
                      onLogoutAdmin?.();
                      closeMenu();
                    }}
                    className="text-sm text-gray-600 underline"
                  >
                    Logout Admin
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    closeMenu();
                    onOpenAdminModal?.();
                  }}
                  className="mt-2 bg-[#ff0000] text-white px-8 py-3 rounded-full text-lg font-bold shadow-lg flex items-center gap-3"
                >
                  <HiShieldCheck /> Admin Login
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;