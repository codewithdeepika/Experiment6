const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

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
  name: String,
  balance: Number
});

// ==========================
// CREATE USERS (for testing)
// ==========================
app.post("/create", async (req, res) => {
  const user = new User(req.body);
  await user.save();
  res.send("User Created");
});

// ==========================
// TRANSACTION TRANSFER
// ==========================
app.post("/transfer", async (req, res) => {
  const { fromId, toId, amount } = req.body;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const sender = await User.findById(fromId).session(session);
    const receiver = await User.findById(toId).session(session);

    if (!sender || !receiver) {
      throw new Error("User not found");
    }

    if (sender.balance < amount) {
      throw new Error("Insufficient balance");
    }

    // Deduct from sender
    sender.balance -= amount;
    await sender.save({ session });

    // Simulate failure (optional for testing rollback)
    // throw new Error("Transaction failed midway");

    // Add to receiver
    receiver.balance += amount;
    await receiver.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.send("Transaction Successful ✅");

  } catch (error) {
    await session.abortTransaction(); // 🔥 ROLLBACK
    session.endSession();

    res.status(400).send("Transaction Failed ❌: " + error.message);
  }
});

// ==========================
// CHECK BALANCE
// ==========================
app.get("/users", async (req, res) => {
  const users = await User.find();
  res.json(users);
});

// ==========================
// SERVER
// ==========================
app.listen(3002, () => {
  console.log("Server running on http://localhost:3002");
});