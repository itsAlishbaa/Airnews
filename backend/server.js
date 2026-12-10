// require("dotenv").config();
// const express = require("express");
// const mongoose = require("mongoose");
// const cors = require("cors");
// const multer = require("multer");
// const path = require("path");
// const fs = require("fs");
// const Post = require("./models/Post");

// const app = express();
// app.use(cors());
// app.use(express.json());

// // Ensure directories exist
// const imagesDir = path.join(__dirname, "public/images");
// const backupDir = path.join(__dirname, "backups");
// const seedFilePath = path.join(__dirname, "seed.js");

// if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir, { recursive: true });
// if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

// app.use("/images", express.static(imagesDir));

// // Auto-Sync Helper: Updates BOTH local drive backup JSON AND backend/seed.js automatically
// async function syncAllStorage() {
//   try {
//     const allPosts = await Post.find().sort({ id: 1 }).lean();

//     // Clean MongoDB internal fields (_id, __v) for clean seed.js & backup
//     const cleanPosts = allPosts.map(({ _id, __v, ...rest }) => rest);

//     // 1. Save to Local Drive Backup JSON
//     const backupFile = path.join(backupDir, "air_news_drive_backup.json");
//     fs.writeFileSync(
//       backupFile,
//       JSON.stringify(
//         {
//           exportedAt: new Date().toISOString(),
//           totalPosts: cleanPosts.length,
//           posts: cleanPosts,
//         },
//         null,
//         2
//       )
//     );

//     // 2. Overwrite backend/seed.js so newly added/edited posts appear directly in seed.js
//     const seedFileContent = `require("dotenv").config();
// const mongoose = require("mongoose");
// const Post = require("./models/Post");

// const campusDemoPosts = ${JSON.stringify(cleanPosts, null, 4)};

// async function seedDB() {
//     try {
//         await mongoose.connect(process.env.MONGO_URI);
//         await Post.deleteMany({});
//         await Post.insertMany(campusDemoPosts);
//         console.log("✅ " + campusDemoPosts.length + " Air University Posts successfully seeded into MongoDB!");
//         process.exit();
//     } catch (err) {
//         console.error("❌ Error seeding database:", err);
//         process.exit(1);
//     }
// }

// seedDB();
// `;
//     fs.writeFileSync(seedFilePath, seedFileContent, "utf-8");
//     console.log(`🔄 Synced ${cleanPosts.length} posts to MongoDB, seed.js, and drive backup!`);
//   } catch (err) {
//     console.error("Storage sync error:", err);
//   }
// }

// mongoose
//   .connect(process.env.MONGO_URI)
//   .then(async () => {
//     console.log("✅ MongoDB Connected Successfully");
//     await syncAllStorage();
//   })
//   .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// // Admin Password Verification Middleware
// function verifyAdmin(req, res, next) {
//   const adminPass = req.headers["x-admin-password"];
//   const validPass = process.env.ADMIN_PASSWORD || "airuni2026";
//   if (adminPass !== validPass) {
//     return res.status(401).json({ error: "Unauthorized: Invalid Admin Password" });
//   }
//   next();
// }

// // Multer Storage
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => cb(null, imagesDir),
//   filename: (req, file, cb) =>
//     cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname)),
// });
// const upload = multer({ storage });

// // Dedicated Image Upload Endpoint
// const handleImageUpload = (req, res) => {
//   if (!req.file) return res.status(400).json({ error: "No image file uploaded" });
//   res.json({ imageUrl: `/images/${req.file.filename}` });
// };
// app.post("/upload", verifyAdmin, upload.single("image"), handleImageUpload);
// app.post("/posts/upload", verifyAdmin, upload.single("image"), handleImageUpload);

// // Admin Login Check Endpoint
// app.post("/admin/login", (req, res) => {
//   const { password } = req.body;
//   const validPass = process.env.ADMIN_PASSWORD || "airuni2026";
//   if (password === validPass) {
//     return res.json({ success: true, message: "Administrator access granted" });
//   }
//   return res.status(401).json({ success: false, message: "Incorrect Administrator Password" });
// });

// // Download Drive Backup Endpoint
// app.get("/admin/backup", verifyAdmin, async (req, res) => {
//   await syncAllStorage();
//   const backupFile = path.join(backupDir, "air_news_drive_backup.json");
//   res.download(backupFile, `AirNews_Backup_${new Date().toISOString().slice(0, 10)}.json`);
// });

// // GET All Posts (Newest first on frontend)
// app.get("/posts", async (req, res) => {
//   try {
//     const filter = {};
//     if (req.query.category) filter.category = req.query.category;
//     if (req.query.type) filter.type = req.query.type;
//     if (req.query.isTrending) filter.isTrending = req.query.isTrending === "true";

//     const posts = await Post.find(filter).sort({ id: -1 });
//     res.json(posts);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // GET Single Post
// app.get("/posts/:id", async (req, res) => {
//   try {
//     const post = await Post.findOne({ id: Number(req.params.id) });
//     if (!post) return res.status(404).json({ message: "Post not found" });
//     res.json(post);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // POST Create Post (Saves to MongoDB + seed.js + Drive Backup)
// app.post("/posts", verifyAdmin, upload.single("image"), async (req, res) => {
//   try {
//     const lastPost = await Post.findOne().sort({ id: -1 });
//     const nextId = lastPost ? lastPost.id + 1 : 1;

//     const now = new Date();
//     const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

//     const newPost = new Post({
//       id: nextId,
//       type: req.body.type || "news",
//       heading: req.body.heading,
//       subHeading: req.body.subHeading,
//       description: req.body.description,
//       image: req.file ? `/images/${req.file.filename}` : req.body.image || "",
//       category: req.body.category,
//       isTrending: req.body.isTrending === "true" || req.body.isTrending === true,
//       isLocal: true,
//       likes: 0,
//       comments: [],
//       uploadedDate: req.body.uploadedDate || now.toISOString().split("T")[0],
//       uploadedTime: req.body.uploadedTime || now.toTimeString().slice(0, 5),
//       day: req.body.day || days[now.getDay()],
//       status: "active",
//     });

//     await newPost.save();
//     await syncAllStorage();

//     res.status(201).json({
//       ...newPost.toObject(),
//       _storageInfo: {
//         database: "MongoDB (air_news -> posts)",
//         seedFile: seedFilePath,
//         driveBackupFile: path.join(backupDir, "air_news_drive_backup.json"),
//         imageSavedAs: newPost.image || "No custom image",
//       },
//     });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });

// // UPDATE Post (Likes, Comments, Edits -> syncs MongoDB + seed.js + Drive Backup)
// const handleUpdatePost = async (req, res) => {
//   try {
//     const updated = await Post.findOneAndUpdate(
//       { id: Number(req.params.id) },
//       { $set: req.body },
//       { new: true }
//     );
//     if (!updated) return res.status(404).json({ error: "Post not found" });
//     await syncAllStorage();

//     res.json({
//       ...updated.toObject(),
//       _storageInfo: {
//         database: "MongoDB (air_news -> posts)",
//         seedFile: seedFilePath,
//         driveBackupFile: path.join(backupDir, "air_news_drive_backup.json"),
//         imageSavedAs: updated.image || "No custom image",
//       },
//     });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };

// app.patch("/posts/:id", handleUpdatePost);
// app.put("/posts/:id", handleUpdatePost);

// // DELETE Post (Removes from MongoDB + seed.js + Drive Backup)
// app.delete("/posts/:id", verifyAdmin, async (req, res) => {
//   try {
//     await Post.findOneAndDelete({ id: Number(req.params.id) });
//     await syncAllStorage();
//     res.json({ message: "Deleted successfully" });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`🚀 Air News API running at http://localhost:${PORT}`));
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
const seedFilePath = path.join(__dirname, "seed.js");

if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir, { recursive: true });
if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

app.use("/images", express.static(imagesDir));

// Auto-Sync Helper: Updates BOTH local drive backup JSON AND backend/seed.js automatically
async function syncAllStorage() {
  try {
    const allPosts = await Post.find().sort({ id: 1 }).lean();

    // Clean MongoDB internal fields (_id, __v) for clean seed.js & backup
    const cleanPosts = allPosts.map(({ _id, __v, ...rest }) => rest);

    // 1. Save to Local Drive Backup JSON
    const backupFile = path.join(backupDir, "air_news_drive_backup.json");
    fs.writeFileSync(
      backupFile,
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          totalPosts: cleanPosts.length,
          posts: cleanPosts,
        },
        null,
        2
      )
    );

    // 2. Overwrite backend/seed.js so newly added/edited posts appear directly in seed.js
    const seedFileContent = `require("dotenv").config();
const mongoose = require("mongoose");
const Post = require("./models/Post");

const campusDemoPosts = ${JSON.stringify(cleanPosts, null, 4)};

async function seedDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        await Post.deleteMany({});
        await Post.insertMany(campusDemoPosts);
        console.log("✅ " + campusDemoPosts.length + " Air University Posts successfully seeded into MongoDB!");
        process.exit();
    } catch (err) {
        console.error("❌ Error seeding database:", err);
        process.exit(1);
    }
}

seedDB();
`;
    fs.writeFileSync(seedFilePath, seedFileContent, "utf-8");
    console.log(`🔄 Synced ${cleanPosts.length} posts to MongoDB, seed.js, and drive backup!`);
  } catch (err) {
    console.error("Storage sync error:", err);
  }
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("✅ MongoDB Connected Successfully");
    await syncAllStorage();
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

// Dedicated Image Upload Endpoint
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

// Download Drive Backup Endpoint
app.get("/admin/backup", verifyAdmin, async (req, res) => {
  await syncAllStorage();
  const backupFile = path.join(backupDir, "air_news_drive_backup.json");
  res.download(backupFile, `AirNews_Backup_${new Date().toISOString().slice(0, 10)}.json`);
});

// GET All Posts (Newest first on frontend)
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

// POST Create Post (Saves to MongoDB + seed.js + Drive Backup)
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
    await syncAllStorage();

    res.status(201).json({
      ...newPost.toObject(),
      _storageInfo: {
        database: "MongoDB (air_news -> posts)",
        seedFile: seedFilePath,
        driveBackupFile: path.join(backupDir, "air_news_drive_backup.json"),
        imageSavedAs: newPost.image || "No custom image",
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ADD Comment to Post
app.post("/posts/:id/comments", async (req, res) => {
  try {
    const { name, email, picture, text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Comment text is required" });
    }

    const commentObj = {
      name: name || "AU Student",
      email: email || "",
      picture: picture || "",
      text: text.trim(),
    };

    const updated = await Post.findOneAndUpdate(
      { id: Number(req.params.id) },
      { $push: { comments: commentObj } },
      { new: true }
    );

    if (!updated) return res.status(404).json({ error: "Post not found" });
    await syncAllStorage();
    res.status(201).json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// UPDATE (Edit) Specific Comment by Index
app.put("/posts/:id/comments/:index", async (req, res) => {
  try {
    const post = await Post.findOne({ id: Number(req.params.id) });
    if (!post) return res.status(404).json({ error: "Post not found" });

    const idx = Number(req.params.index);
    const { email, text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ error: "Comment text is required" });
    if (idx < 0 || idx >= post.comments.length) return res.status(404).json({ error: "Comment not found" });

    const existing = post.comments[idx];
    if (typeof existing === "object" && existing.email && existing.email !== email) {
      return res.status(403).json({ error: "You can only edit your own comment" });
    }

    post.comments[idx] = {
      ...(typeof existing === "object" ? existing : { name: "AU Student", email: email || "", picture: "" }),
      text: text.trim(),
      edited: true,
    };
    post.markModified("comments");
    await post.save();
    await syncAllStorage();

    res.json(post);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE Specific Comment by Index
app.delete("/posts/:id/comments/:index", async (req, res) => {
  try {
    const post = await Post.findOne({ id: Number(req.params.id) });
    if (!post) return res.status(404).json({ error: "Post not found" });

    const idx = Number(req.params.index);
    const { email } = req.body || {};
    if (idx < 0 || idx >= post.comments.length) return res.status(404).json({ error: "Comment not found" });

    const existing = post.comments[idx];
    if (typeof existing === "object" && existing.email && existing.email !== email) {
      return res.status(403).json({ error: "You can only delete your own comment" });
    }

    post.comments.splice(idx, 1);
    post.markModified("comments");
    await post.save();
    await syncAllStorage();

    res.json(post);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// UPDATE Post (Likes, Edits -> syncs MongoDB + seed.js + Drive Backup)
const handleUpdatePost = async (req, res) => {
  try {
    const updated = await Post.findOneAndUpdate(
      { id: Number(req.params.id) },
      { $set: req.body },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Post not found" });
    await syncAllStorage();

    res.json({
      ...updated.toObject(),
      _storageInfo: {
        database: "MongoDB (air_news -> posts)",
        seedFile: seedFilePath,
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

// DELETE Post (Removes from MongoDB + seed.js + Drive Backup)
app.delete("/posts/:id", verifyAdmin, async (req, res) => {
  try {
    await Post.findOneAndDelete({ id: Number(req.params.id) });
    await syncAllStorage();
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Air News API running at http://localhost:${PORT}`));