const express = require("express");
const router = express.Router();
const pool = require("../db");
const socketHelper = require("../socket");

// ➕ Add item
router.post("/", async (req, res) => {
  try {
    const { name, category, price } = req.body;
    const cleanName = typeof name === "string" ? name.trim() : "";
    const parsedPrice = Number(price);

    if (!cleanName || !parsedPrice || parsedPrice <= 0) {
      return res.status(400).json({ error: "Invalid item name or price" });
    }

    const result = await pool.query(
      `INSERT INTO items (name, category, price)
       VALUES ($1,$2,$3)
       RETURNING *`,
      [cleanName, category, parsedPrice]
    );

    const item = result.rows[0];
    res.json(item);

    // Emit new item event for realtime clients
    try {
      const io = socketHelper.getIo();
      if (io) io.emit("item:created", item);
    } catch (err) {
      console.error("Failed to emit item:created", err);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add item" });
  }
});

// 📄 Get all items
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM items ORDER BY item_id DESC"
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch items" });
  }
});

module.exports = router;
