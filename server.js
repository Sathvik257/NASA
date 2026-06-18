require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const galleryRoutes = require("./routes/galleryRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({
    message: "NASA Gallery API is running",
    endpoints: {
      auth: "/api/auth",
      gallery: "/api/gallery",
      nasaApod: "/api/gallery/nasa/apod"
    }
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/gallery", galleryRoutes);

app.use((err, req, res, next) => {
  if (err.name === "MulterError") {
    return res.status(400).json({ message: err.message });
  }

  res.status(500).json({ message: "Server error" });
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
