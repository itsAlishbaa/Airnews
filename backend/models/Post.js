const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
    id: { type: Number, unique: true },
    type: { type: String, default: "news" }, // "news" ya "blog"
    heading: { type: String, required: true },
    subHeading: { type: String, required: true },
    description: { type: String, required: true },
    image: { type: String, default: "" },
    category: { type: String, required: true },
    isTrending: { type: Boolean, default: false },
    isLocal: { type: Boolean, default: false },
    likes: { type: Number, default: 0 },
    comments: { type: mongoose.Schema.Types.Mixed, default: [] },
    uploadedDate: { type: String },
    uploadedTime: { type: String },
    day: { type: String },
    status: { type: String, default: "active" }
});

module.exports = mongoose.model("Post", postSchema);