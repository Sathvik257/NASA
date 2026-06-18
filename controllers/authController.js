const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const toPublicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email
});

const createToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      name: user.name,
      email: user.email
    },
    process.env.JWT_SECRET || process.env.SESSION_SECRET,
    { expiresIn: "1d" }
  );
};

exports.postRegister = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    res.status(201).json({
      message: "User registered successfully",
      user: toPublicUser(user),
      token: createToken(user)
    });
  } catch (err) {
    res.status(500).json({ message: "Register failed" });
  }
};

exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password" });
    }

    res.json({
      message: "Login successful",
      user: toPublicUser(user),
      token: createToken(user)
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed" });
  }
};

exports.logout = (req, res) => {
  res.json({ message: "Logout successful. Remove the token on the client." });
};

exports.me = (req, res) => {
  res.json({ user: req.user });
};
