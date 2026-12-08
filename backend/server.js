require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Post = require("./models/Post");

const app = express();
app.use(cors());
app.use(express.json());

// Ensure directories exist
const imagesDir = path.join(__dirname, "public/images");
const backupDir = path.join(__dirname, "backups");
if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir, { recursive: true });
if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

app.use("/images", express.static(imagesDir));

// Auto-Backup Helper: Saves all MongoDB posts to local drive JSON file
async function syncDriveBackup() {
  try {
    const allPosts = await Post.find().sort({ id: -1 }).lean();
    const backupFile = path.join(backupDir, "air_news_drive_backup.json");
    fs.writeFileSync(
      backupFile,
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          totalPosts: allPosts.length,
          posts: allPosts,
        },
        null,
        2
      )
    );
  } catch (err) {
    console.error("Backup sync error:", err);
  }
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("✅ MongoDB Connected Successfully");
    await syncDriveBackup();
    console.log("💾 Local Drive Backup synced at:", path.join(backupDir, "air_news_drive_backup.json"));
  })
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// Admin Password Verification Middleware
function verifyAdmin(req, res, next) {
  const adminPass = req.headers["x-admin-password"];
  const validPass = process.env.ADMIN_PASSWORD || "airuni2026";
  if (adminPass !== validPass) {
    return res.status(401).json({ error: "Unauthorized: Invalid Admin Password" });
  }
  next();
}

// Multer Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, imagesDir),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname)),
});
const upload = multer({ storage });

// Dedicated Image Upload Endpoint (supports both /upload and /posts/upload)
const handleImageUpload = (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No image file uploaded" });
  res.json({ imageUrl: `/images/${req.file.filename}` });
};
app.post("/upload", verifyAdmin, upload.single("image"), handleImageUpload);
app.post("/posts/upload", verifyAdmin, upload.single("image"), handleImageUpload);

// Admin Login Check Endpoint
app.post("/admin/login", (req, res) => {
  const { password } = req.body;
  const validPass = process.env.ADMIN_PASSWORD || "airuni2026";
  if (password === validPass) {
    return res.json({ success: true, message: "Administrator access granted" });
  }
  return res.status(401).json({ success: false, message: "Incorrect Administrator Password" });
});

// Download Drive Backup Endpoint (Admin Only)
app.get("/admin/backup", verifyAdmin, async (req, res) => {
  await syncDriveBackup();
  const backupFile = path.join(backupDir, "air_news_drive_backup.json");
  res.download(backupFile, `AirNews_Backup_${new Date().toISOString().slice(0, 10)}.json`);
});

// GET All Posts (Public - Students & Admin)
app.get("/posts", async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.type) filter.type = req.query.type;
    if (req.query.isTrending) filter.isTrending = req.query.isTrending === "true";

    const posts = await Post.find(filter).sort({ id: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET Single Post
app.get("/posts/:id", async (req, res) => {
  try {
    const post = await Post.findOne({ id: Number(req.params.id) });
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST Create Post (Admin Password Required)
app.post("/posts", verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const lastPost = await Post.findOne().sort({ id: -1 });
    const nextId = lastPost ? lastPost.id + 1 : 1;

    const now = new Date();
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    const newPost = new Post({
      id: nextId,
      type: req.body.type || "news",
      heading: req.body.heading,
      subHeading: req.body.subHeading,
      description: req.body.description,
      image: req.file ? `/images/${req.file.filename}` : req.body.image || "",
      category: req.body.category,
      isTrending: req.body.isTrending === "true" || req.body.isTrending === true,
      isLocal: true,
      likes: 0,
      comments: [],
      uploadedDate: req.body.uploadedDate || now.toISOString().split("T")[0],
      uploadedTime: req.body.uploadedTime || now.toTimeString().slice(0, 5),
      day: req.body.day || days[now.getDay()],
      status: "active",
    });

    await newPost.save();
    await syncDriveBackup();

    res.status(201).json({
      ...newPost.toObject(),
      _storageInfo: {
        database: "MongoDB (air_news -> posts)",
        driveBackupFile: path.join(backupDir, "air_news_drive_backup.json"),
        imageSavedAs: newPost.image || "No custom image",
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// UPDATE Post (Supports both PATCH & PUT for Likes, Comments, and Admin Edits)
const handleUpdatePost = async (req, res) => {
  try {
    const updated = await Post.findOneAndUpdate(
      { id: Number(req.params.id) },
      { $set: req.body },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Post not found" });
    await syncDriveBackup();

    res.json({
      ...updated.toObject(),
      _storageInfo: {
        database: "MongoDB (air_news -> posts)",
        driveBackupFile: path.join(backupDir, "air_news_drive_backup.json"),
        imageSavedAs: updated.image || "No custom image",
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

app.patch("/posts/:id", handleUpdatePost);
app.put("/posts/:id", handleUpdatePost);

// DELETE Post (Admin Password Required)
app.delete("/posts/:id", verifyAdmin, async (req, res) => {
  try {
    await Post.findOneAndDelete({ id: Number(req.params.id) });
    await syncDriveBackup();
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Air News API running at http://localhost:${PORT}`));