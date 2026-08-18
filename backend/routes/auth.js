import express from "express";
import User from "../models/User.js";

const router = express.Router();

// POST /api/auth/login
// Intentionally simple: no passwords. You pick a username and a role.
// If the username already exists, you log in as that user with their saved role.
router.post("/login", async (req, res) => {
  try {
    const { username, role } = req.body;
    if (!username || !role) {
      return res.status(400).json({ error: "username and role are required" });
    }

    let user = await User.findOne({ username });
    if (!user) {
      user = await User.create({ username, role });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
