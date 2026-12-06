import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { POSTS_URL } from "../lib/api";

export default function CreatePost({ isAdmin }) {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        type: "news",
        heading: "",
        subHeading: "",
        description: "",
        category: "education",
        image: "/images/blog-1.jpg",
        isTrending: false,
    });
    const [file, setFile] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    if (!isAdmin) {
        return (
            <div className="max-w-xl mx-auto px-4 py-20 text-center">
                <h2 className="text-xl font-black text-red-600 mb-2">
                    Administrator Access Only
                </h2>
                <p className="text-sm text-gray-600">
                    Please click the <strong>Admin</strong> button in the top navigation bar and enter the password to publish news.
                </p>
            </div>
        );
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        const pass = sessionStorage.getItem("au_admin_pass");

        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        if (file) fd.append("image", file);

        try {
            const res = await fetch(POSTS_URL, {
                method: "POST",
                headers: { "x-admin-password": pass },
                body: fd,
            });

            setSubmitting(false);
            if (res.ok) {
                alert("✅ Published & synced to Local Drive Backup!");
                navigate("/");
            } else {
                alert("❌ Failed to publish. Verify Administrator Password.");
            }
        } catch {
            setSubmitting(false);
            alert("❌ Backend server not reachable.");
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-10">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-xs">
                <h1 className="text-2xl font-black mb-1">Publish Air University Update</h1>
                <p className="text-xs text-gray-500 mb-6">
                    Every post is stored in MongoDB and automatically backed up to your local drive JSON file.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold mb-1">Post Type</label>
                            <select
                                value={form.type}
                                onChange={(e) => setForm({ ...form, type: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                            >
                                <option value="news">Campus News / Update</option>
                                <option value="blog">Student / Faculty Blog</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold mb-1">Category</label>
                            <select
                                value={form.category}
                                onChange={(e) => setForm({ ...form, category: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                            >
                                <option value="education">Education &amp; Exams</option>
                                <option value="technology">Technology &amp; AI</option>
                                <option value="scholarships">Scholarships</option>
                                <option value="events">Events &amp; Societies</option>
                                <option value="campus">Campus Life</option>
                                <option value="business">Business &amp; Career</option>
                                <option value="sports">Sports</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold mb-1">Headline</label>
                        <input
                            type="text"
                            required
                            value={form.heading}
                            onChange={(e) => setForm({ ...form, heading: e.target.value })}
                            placeholder="e.g., Fall 2026 Final Exam Datesheet Announced"
                            className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold mb-1">Sub-Heading</label>
                        <input
                            type="text"
                            required
                            value={form.subHeading}
                            onChange={(e) => setForm({ ...form, subHeading: e.target.value })}
                            placeholder="Short summary line"
                            className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold mb-1">Full Article / Notice Content</label>
                        <textarea
                            rows="5"
                            required
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold mb-1">Upload Cover Image (Optional)</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setFile(e.target.files[0])}
                            className="w-full text-xs"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-[#ff0000] hover:bg-red-700 text-white font-bold py-2.5 rounded-full transition"
                    >
                        {submitting ? "Publishing..." : "Publish & Sync Backup"}
                    </button>
                </form>
            </div>
        </div>
    );
}