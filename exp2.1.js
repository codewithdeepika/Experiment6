const express = require("express");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());

const SECRET = "mysecretkey";

// ==========================
// 1. LOGGING MIDDLEWARE
// ==========================
const logger = (req, res, next) => {
  console.log(`${req.method} ${req.url} - ${new Date().toISOString()}`);
  next(); // pass control to next middleware
};

app.use(logger);

// ==========================
// 2. AUTH MIDDLEWARE
// ==========================
const authenticate = (req, res, next) => {
  const token = req.headers["authorization"];

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

// ==========================
// 3. PUBLIC ROUTE
// ==========================
app.get("/", (req, res) => {
  res.send("Public Route - No Auth Required");
});

// ==========================
// 4. LOGIN ROUTE (Generate Token)
// ==========================
app.post("/login", (req, res) => {
  console.log(req.body); // DEBUG LINE

  const { username } = req.body;

  const token = jwt.sign({ username }, SECRET, { expiresIn: "1h" });

  res.json({ token });
});

// ==========================
// 5. PROTECTED ROUTE
// ==========================
app.get("/protected", authenticate, (req, res) => {
  res.send(`Welcome ${req.user.username} - Protected Data`);
});

// ==========================
// 6. ERROR HANDLING MIDDLEWARE
// ==========================
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal Server Error" });
});

// ==========================
// SERVER START
// ==========================
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});