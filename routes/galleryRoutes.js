const express = require("express");
const multer = require("multer");
const router = express.Router();

const galleryController = require("../controllers/galleryController");
const isLoggedIn = require("../middleware/auth");
const upload = multer({ storage: multer.memoryStorage() });

router.get("/nasa/apod", isLoggedIn, galleryController.fetchNASA);

router.post("/upload", isLoggedIn, upload.array("image", 10), galleryController.uploadImage);

router.post("/", isLoggedIn, galleryController.saveImage);

router.get("/", isLoggedIn, galleryController.showGallery);

router.get("/:id", isLoggedIn, galleryController.getImage);

router.put("/:id", isLoggedIn, galleryController.updateImage);

router.delete("/:id", isLoggedIn, galleryController.deleteImage);

module.exports = router;
