console.log("CORRECT SERVER FILE RUNNING ✅");
const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const app = express();
app.use(express.json());

const SECRET = "banksecretkey";

// ==========================
// DB CONNECTION
// ==========================
mongoose.connect("mongodb://127.0.0.1:27017/bankDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// ==========================
// USER MODEL
// ==========================
const User = mongoose.model("User", {
  username: String,
  password: String,
  balance: { type: Number, default: 1000 }
});

// ==========================
// REGISTER
// ==========================
app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = new User({
    username,
    password: hashedPassword
  });

  await user.save();

  res.send("User Registered Successfully");
});

// ==========================
// LOGIN
// ==========================
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });

  if (!user) return res.status(400).send("User not found");

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) return res.status(400).send("Invalid credentials");

  const token = jwt.sign(
    { id: user._id, username: user.username },
    SECRET,
    { expiresIn: "1m" }
  );

  res.json({ token });
});

// ==========================
// AUTH MIDDLEWARE
// ==========================
const auth = (req, res, next) => {
  const token = req.headers["authorization"];

  if (!token) return res.status(401).send("No token");

  try {
    const verified = jwt.verify(token, SECRET);
    req.user = verified;
    next();
  } catch {
    res.status(401).send("Invalid or expired token");
  }
};

// ==========================
// PROTECTED ROUTE (BANK)
// ==========================
app.get("/balance", auth, async (req, res) => {
  const user = await User.findById(req.user.id);
  res.send(`Balance: ₹${user.balance}`);
});
app.post("/test", (req, res) => {
  res.send("TEST WORKING");
});
// ==========================
// SERVER
// ==========================
app.listen(3001, () => {
  console.log("Server running on http://localhost:3001");
});