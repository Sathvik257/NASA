const axios = require("axios");
const Gallery = require("../models/Gallery");
const cloudinary = require("../config/cloudinary");

const getAuthUserId = (req) => req.user.id;

const uploadBufferToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "space_gallery" },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    stream.end(buffer);
  });
};

exports.fetchNASA = async (req, res) => {
  try {
    const nasaApiKey = process.env.NASA_API_KEY || "DEMO_KEY";
    const response = await axios.get(
      `https://api.nasa.gov/planetary/apod?api_key=${nasaApiKey}`
    );

    res.json({ image: response.data });
  } catch (err) {
    const fallbackImage = {
      title: "Galaxy",
      url: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
      date: "2026-06-18",
      explanation: "Offline fallback image used when NASA API fails."
    };

    res.json({
      source: "fallback",
      image: fallbackImage
    });
  }
};

exports.uploadImage = async (req, res) => {
  try {
    const { title, date, description } = req.body;
    const files = req.files || [];

    if (files.length === 0) {
      return res.status(400).json({ message: "At least one image file is required" });
    }

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    const images = await Promise.all(
      files.map(async (file) => {
        const uploadResult = await uploadBufferToCloudinary(file.buffer);

        return Gallery.create({
          title,
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id,
          date,
          description: description || "",
          userId: getAuthUserId(req)
        });
      })
    );

    res.status(201).json({
      message: "Image uploaded successfully",
      image: images[0],
      images
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Image upload failed" });
  }
};

exports.saveImage = async (req, res) => {
  try {
    const { title, url, date, explanation, description } = req.body;

    if (!title || !url) {
      return res.status(400).json({ message: "Title and url are required" });
    }

    let imageUrl = url;
    let publicId = "";

    try {
      const uploadResult = await cloudinary.uploader.upload(url, {
        folder: "space_gallery"
      });

      imageUrl = uploadResult.secure_url;
      publicId = uploadResult.public_id;
    } catch (cloudErr) {
      console.log("Cloudinary failed, saving original URL");
    }

    const image = await Gallery.create({
      title,
      url: imageUrl,
      publicId,
      date,
      description: description || explanation || "",
      userId: getAuthUserId(req)
    });

    res.status(201).json({
      message: "Image saved successfully",
      image
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Image save failed" });
  }
};

exports.showGallery = async (req, res) => {
  try {
    const images = await Gallery.find({
      userId: getAuthUserId(req)
    });

    res.json({ images });
  } catch (err) {
    res.status(500).json({ message: "Could not load gallery" });
  }
};

exports.getImage = async (req, res) => {
  try {
    const image = await Gallery.findOne({
      _id: req.params.id,
      userId: getAuthUserId(req)
    });

    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    res.json({ image });
  } catch (err) {
    res.status(500).json({ message: "Could not load image" });
  }
};

exports.updateImage = async (req, res) => {
  try {
    const { title, description } = req.body;

    const image = await Gallery.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: getAuthUserId(req)
      },
      {
        title,
        description
      },
      { new: true, runValidators: true }
    );

    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    res.json({
      message: "Image updated successfully",
      image
    });
  } catch (err) {
    res.status(500).json({ message: "Image update failed" });
  }
};

exports.deleteImage = async (req, res) => {
  try {
    const image = await Gallery.findOne({
      _id: req.params.id,
      userId: getAuthUserId(req)
    });

    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    if (image.publicId) {
      await cloudinary.uploader.destroy(image.publicId);
    }

    await Gallery.findOneAndDelete({
      _id: req.params.id,
      userId: getAuthUserId(req)
    });

    res.json({ message: "Image deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Image delete failed" });
  }
};
