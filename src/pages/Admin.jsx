import { POSTS_URL, UPLOAD_URL, API_BASE_URL, postImage, FALLBACK_IMAGE } from "../lib/api";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiPlus,
  HiPencil,
  HiTrash,
  HiEye,
  HiEyeOff,
  HiThumbUp,
  HiChatAlt,
  HiX,
  HiDownload,
  HiUpload,
  HiSearch,
  HiShieldCheck,
  HiCheckCircle,
  HiCode,
} from "react-icons/hi";
import { FaImage } from "react-icons/fa";

const API_URL = POSTS_URL;

const emptyPost = {
  id: 0,
  type: "news",
  heading: "",
  subHeading: "",
  description: "",
  image: "",
  category: "education",
  isTrending: false,
  isLocal: true,
  likes: 0,
  comments: [],
  uploadedDate: "",
  uploadedTime: "",
  day: "",
  status: "active",
};

const categories = [
  "education",
  "technology",
  "scholarships",
  "events",
  "campus",
  "business",
  "sports",
  "breaking news",
  "artificial intelligence",
  "announcements",
];

const daysOfWeek = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const Admin = ({ isAdmin }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ ...emptyPost });
  const [imagePreview, setImagePreview] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [lastSavedReceipt, setLastSavedReceipt] = useState(null);
  const [showJsonModal, setShowJsonModal] = useState(false);
  const fileInputRef = useRef(null);

  const getAdminHeaders = (json = true) => {
    const headers = {
      "x-admin-password": sessionStorage.getItem("au_admin_pass") || "",
    };
    if (json) headers["Content-Type"] = "application/json";
    return headers;
  };

  const loadPosts = async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setPosts(data);
    } catch (err) {
      console.error("Error loading posts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  if (!isAdmin) {
    return (
      <div className="min-h-[70vh] bg-[#f1f1f1] flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full text-center border-t-4 border-[#ff0000]">
          <div className="w-16 h-16 rounded-full bg-red-50 text-[#ff0000] flex items-center justify-center mx-auto mb-4">
            <HiShieldCheck className="text-4xl" />
          </div>
          <h2 className="text-2xl font-extrabold text-black mb-2">
            Administrator Access Only
          </h2>
          <p className="text-gray-500 text-sm">
            Please click the red <strong>Admin</strong> button in the top navigation bar and enter the Administrator Password.
          </p>
        </div>
      </div>
    );
  }

  const savePost = async (post) => {
    try {
      if (post.id === 0) {
        const { id, ...newPost } = post;
        const res = await fetch(API_URL, {
          method: "POST",
          headers: getAdminHeaders(true),
          body: JSON.stringify(newPost),
        });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const created = await res.json();
        setPosts((prev) => [created, ...prev]);
        setLastSavedReceipt({
          action: "Created New Post",
          id: created.id,
          heading: created.heading,
          image: created.image,
          database: "MongoDB (air_news -> posts collection)",
          driveFile:
            created._storageInfo?.driveBackupFile ||
            "backend/backups/air_news_drive_backup.json",
          time: new Date().toLocaleTimeString(),
        });
      } else {
        const res = await fetch(`${API_URL}/${post.id}`, {
          method: "PATCH",
          headers: getAdminHeaders(true),
          body: JSON.stringify(post),
        });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const updated = await res.json();
        setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        setLastSavedReceipt({
          action: "Updated Post",
          id: updated.id,
          heading: updated.heading,
          image: updated.image,
          database: "MongoDB (air_news -> posts collection)",
          driveFile: "backend/backups/air_news_drive_backup.json",
          time: new Date().toLocaleTimeString(),
        });
      }
    } catch (error) {
      console.error("Save error:", error);
      alert("Failed to save post. Make sure backend server is running and you are logged in.");
      throw error;
    }
  };

  const deletePost = async (id) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: getAdminHeaders(false),
    });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const toggleStatus = async (id) => {
    const post = posts.find((p) => p.id === id);
    if (!post) return;
    const newStatus = post.status === "active" ? "inactive" : "active";
    const res = await fetch(`${API_URL}/${id}`, {
      method: "PATCH",
      headers: getAdminHeaders(true),
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      const result = await res.json();
      setPosts((prev) => prev.map((p) => (p.id === result.id ? result : p)));
    }
  };

  const editPost = (post) => {
    setFormData({ ...post });
    setImagePreview(postImage(post.image));
    setEditingId(post.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setFormData({ ...emptyPost });
    setImagePreview("");
    setEditingId(null);
    setShowForm(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("Image too large (max 10MB).");
      return;
    }

    setUploadingImage(true);
    const fd = new FormData();
    fd.append("image", file);

    try {
      const res = await fetch(UPLOAD_URL, {
        method: "POST",
        headers: getAdminHeaders(false),
        body: fd,
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Upload failed");
      }
      const data = await res.json();
      setFormData((prev) => ({ ...prev, image: data.imageUrl }));
      setImagePreview(postImage(data.imageUrl));
    } catch (err) {
      console.error("Upload error:", err);
      alert("Failed to upload image: " + err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = () => {
    setFormData((prev) => ({ ...prev, image: "" }));
    setImagePreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.heading || !formData.description || !formData.category) {
      alert("Please fill in heading, description, and category.");
      return;
    }

    setIsSubmitting(true);
    try {
      const now = new Date();
      const uploadedDate = formData.uploadedDate || now.toISOString().split("T")[0];
      const uploadedTime =
        formData.uploadedTime ||
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const day = formData.day || daysOfWeek[now.getDay()];

      const postToSave = {
        ...formData,
        uploadedDate,
        uploadedTime,
        day,
        id: editingId || 0,
      };
      await savePost(postToSave);
      resetForm();
    } catch (error) {
      console.error("Submit error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const exportData = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/backup`, {
        headers: getAdminHeaders(false),
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `AirNews_Drive_Backup_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        return;
      }
    } catch {
      // fallback
    }
    const dataStr = JSON.stringify(posts, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "air_news_backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        const data = Array.isArray(parsed) ? parsed : parsed.posts;
        if (Array.isArray(data)) {
          setPosts(data);
          alert("Backup JSON loaded into view!");
        }
      } catch (err) {
        alert("Error parsing JSON: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const filteredPosts = posts
    .filter((p) => {
      if (filterType !== "all" && p.type !== filterType) return false;
      if (filterStatus !== "all" && p.status !== filterStatus) return false;
      return true;
    })
    .filter((p) => {
      const term = searchTerm.toLowerCase();
      return (
        p.heading.toLowerCase().includes(term) ||
        p.subHeading?.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term) ||
        p.category?.toLowerCase().includes(term)
      );
    });

  const totalPosts = posts.length;
  const activePosts = posts.filter((p) => p.status === "active").length;
  const totalLikes = posts.reduce((sum, p) => sum + (p.likes || 0), 0);
  const totalComments = posts.reduce(
    (sum, p) => sum + (Array.isArray(p.comments) ? p.comments.length : p.comments || 0),
    0
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f1f1f1] flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[#ff0000]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f1f1] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-black">
              Air University Admin Panel
            </h1>
            <p className="text-gray-500 text-sm">
              Stored in MongoDB + auto-backed up to <code className="text-xs bg-gray-200 px-1.5 py-0.5 rounded">backend/backups/air_news_drive_backup.json</code>
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="bg-[#ff0000] text-white px-5 py-2 rounded-full font-semibold shadow-md hover:shadow-lg flex items-center gap-2 transition-all hover:scale-105 text-sm"
            >
              <HiPlus className="text-lg" /> Add New Post
            </button>
            <button
              onClick={() => setShowJsonModal(true)}
              className="bg-black text-white px-4 py-2 rounded-full font-semibold flex items-center gap-2 hover:bg-gray-800 text-sm"
            >
              <HiCode /> View Saved DB JSON
            </button>
            <button
              onClick={exportData}
              className="bg-white border border-gray-300 px-4 py-2 rounded-full font-semibold flex items-center gap-2 hover:bg-gray-50 text-sm"
            >
              <HiDownload /> Download Backup
            </button>
            <label className="bg-white border border-gray-300 px-4 py-2 rounded-full font-semibold flex items-center gap-2 hover:bg-gray-50 cursor-pointer text-sm">
              <HiUpload /> Import JSON
              <input type="file" accept=".json" onChange={importData} className="hidden" />
            </label>
          </div>
        </div>

        {/* LIVE STORAGE CONFIRMATION RECEIPT (Shows immediately after saving) */}
        {lastSavedReceipt && (
          <div className="bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-5 mb-8 shadow-md flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <HiCheckCircle className="text-3xl text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <div className="text-sm font-black text-emerald-900">
                  ✅ {lastSavedReceipt.action} Successfully at {lastSavedReceipt.time}!
                </div>
                <div>
                  <strong>Post #{lastSavedReceipt.id}:</strong> {lastSavedReceipt.heading}
                </div>
                <div>
                  <strong>1. Live Database:</strong>{" "}
                  <code className="bg-white px-1.5 py-0.5 rounded border border-emerald-200">
                    {lastSavedReceipt.database}
                  </code>
                </div>
                <div>
                  <strong>2. Local Drive File:</strong>{" "}
                  <code className="bg-white px-1.5 py-0.5 rounded border border-emerald-200">
                    {lastSavedReceipt.driveFile}
                  </code>
                </div>
                <div>
                  <strong>3. Uploaded Image Path:</strong>{" "}
                  <code className="bg-white px-1.5 py-0.5 rounded border border-emerald-200">
                    {lastSavedReceipt.image || "Default image"}
                  </code>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowJsonModal(true)}
                className="bg-emerald-600 text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-emerald-700"
              >
                Inspect Saved JSON
              </button>
              <button
                onClick={() => setLastSavedReceipt(null)}
                className="text-emerald-700 hover:text-black p-1"
              >
                <HiX className="text-lg" />
              </button>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl shadow p-5 text-center">
            <p className="text-2xl font-bold text-black">{totalPosts}</p>
            <p className="text-gray-500 text-sm">Total Posts</p>
          </div>
          <div className="bg-white rounded-2xl shadow p-5 text-center">
            <p className="text-2xl font-bold text-green-600">{activePosts}</p>
            <p className="text-gray-500 text-sm">Active</p>
          </div>
          <div className="bg-white rounded-2xl shadow p-5 text-center">
            <p className="text-2xl font-bold text-red-500">{totalLikes}</p>
            <p className="text-gray-500 text-sm">Total Likes</p>
          </div>
          <div className="bg-white rounded-2xl shadow p-5 text-center">
            <p className="text-2xl font-bold text-blue-500">{totalComments}</p>
            <p className="text-gray-500 text-sm">Total Comments</p>
          </div>
        </div>

        {/* Add/Edit Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-3xl shadow-xl p-6 md:p-8 mb-8 border-l-4 border-[#ff0000]"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-black">
                  {editingId ? "Edit Post" : "Create New Post"}
                </h2>
                <button
                  onClick={resetForm}
                  className="text-gray-400 hover:text-[#ff0000] transition-colors"
                >
                  <HiX className="text-2xl" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Post Type *
                    </label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-xl px-4 py-2"
                    >
                      <option value="news">News</option>
                      <option value="blog">Blog</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Heading *
                    </label>
                    <input
                      type="text"
                      name="heading"
                      value={formData.heading}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-xl px-4 py-2"
                      placeholder="Enter heading"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Sub Heading
                    </label>
                    <input
                      type="text"
                      name="subHeading"
                      value={formData.subHeading}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-xl px-4 py-2"
                      placeholder="Enter sub heading"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description *
                    </label>
                    <textarea
                      name="description"
                      rows="4"
                      value={formData.description}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-xl px-4 py-2"
                      placeholder="Write full content..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category *
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-xl px-4 py-2"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cover Picture (Upload from PC)
                    </label>
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2"
                      >
                        <FaImage /> Choose Image
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      {uploadingImage && (
                        <span className="text-sm text-blue-500">Uploading...</span>
                      )}
                      {imagePreview && !uploadingImage && (
                        <button
                          type="button"
                          onClick={removeImage}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    {imagePreview && (
                      <div className="mt-3">
                        <img
                          src={imagePreview || FALLBACK_IMAGE}
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          alt="Preview"
                          className="h-32 w-full rounded-xl border border-gray-200 object-cover"
                        />
                        <p className="text-[11px] text-emerald-700 mt-1 font-semibold">
                          ✓ Image ready: {formData.image}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Uploaded Date
                      </label>
                      <input
                        type="date"
                        name="uploadedDate"
                        value={formData.uploadedDate}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-xl px-4 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Uploaded Time
                      </label>
                      <input
                        type="time"
                        name="uploadedTime"
                        value={formData.uploadedTime}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-xl px-4 py-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Day
                    </label>
                    <select
                      name="day"
                      value={formData.day}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-xl px-4 py-2"
                    >
                      <option value="">Auto</option>
                      {daysOfWeek.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-4 pt-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name="isTrending"
                        checked={formData.isTrending}
                        onChange={handleChange}
                      />
                      Trending News
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name="isLocal"
                        checked={formData.isLocal}
                        onChange={handleChange}
                      />
                      Local Campus News
                    </label>
                  </div>
                </div>

                <div className="md:col-span-2 flex justify-end gap-4 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-6 py-2 border border-gray-300 rounded-full font-medium hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || uploadingImage}
                    className="px-6 py-2 bg-[#ff0000] text-white rounded-full font-bold shadow-md hover:shadow-lg transition-all hover:scale-105 disabled:opacity-50"
                  >
                    {isSubmitting
                      ? "Saving..."
                      : editingId
                        ? "Update Post"
                        : "Publish Post"}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex items-center gap-2 bg-white rounded-full px-4 py-1 shadow-sm flex-1 min-w-50">
            <HiSearch className="text-gray-400" />
            <input
              type="text"
              placeholder="Search posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2 outline-none bg-transparent text-sm"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-white border border-gray-200 rounded-full px-4 py-2 text-sm"
          >
            <option value="all">All Types</option>
            <option value="news">News</option>
            <option value="blog">Blog</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white border border-gray-200 rounded-full px-4 py-2 text-sm"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Posts Table WITH PICTURE THUMBNAILS */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          {filteredPosts.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">No posts found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">ID</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Picture</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Heading</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Type</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Category</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Likes</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredPosts.map((post) => (
                    <tr key={post.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-gray-500 font-bold">#{post.id}</td>
                      <td className="px-4 py-3">
                        <img
                          src={postImage(post.image)}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          alt={post.heading}
                          className="w-16 h-11 rounded-lg object-cover border border-gray-200"
                        />
                      </td>
                      <td className="px-4 py-3 font-medium text-black max-w-60 truncate">
                        {post.heading}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${post.type === "news"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-purple-100 text-purple-700"
                            }`}
                        >
                          {post.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{post.category}</td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1">
                          <HiThumbUp className="text-red-500" /> {post.likes || 0}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold ${post.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-600"
                            }`}
                        >
                          {post.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => editPost(post)}
                            className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50"
                            title="Edit"
                          >
                            <HiPencil className="text-lg" />
                          </button>
                          <button
                            onClick={() => deletePost(post.id)}
                            className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50"
                            title="Delete"
                          >
                            <HiTrash className="text-lg" />
                          </button>
                          <button
                            onClick={() => toggleStatus(post.id)}
                            className="p-1 rounded text-gray-500 hover:bg-gray-100"
                            title="Toggle Status"
                          >
                            {post.status === "active" ? (
                              <HiEyeOff className="text-lg" />
                            ) : (
                              <HiEye className="text-lg" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* LIVE SAVED DATABASE JSON MODAL */}
      {showJsonModal && (
        <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4">
          <div className="bg-gray-900 text-emerald-400 rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-gray-700">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
              <div>
                <h3 className="text-white font-bold text-base">
                  Live Saved Database Records ({posts.length} Posts)
                </h3>
                <p className="text-xs text-gray-400">
                  Synced with MongoDB &amp; backend/backups/air_news_drive_backup.json
                </p>
              </div>
              <button
                onClick={() => setShowJsonModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <HiX className="text-2xl" />
              </button>
            </div>
            <pre className="text-xs overflow-auto max-h-[65vh] bg-black/60 p-4 rounded-2xl">
              {JSON.stringify(posts, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;