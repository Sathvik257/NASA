const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const isLoggedIn = require("../middleware/auth");

router.post("/register", authController.postRegister);
router.post("/login", authController.postLogin);
router.post("/logout", authController.logout);
router.get("/me", isLoggedIn, authController.me);

module.exports = router;
