const mongoose = require("mongoose");

const gallerySchema = new mongoose.Schema({
  title: String,
  url: String,
  publicId: String,
  date: String,
  description: String,
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }
});

module.exports = mongoose.model("Gallery", gallerySchema);