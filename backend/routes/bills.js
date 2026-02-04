const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/billsController");
const pool = require("../db");

router.post("/", ctrl.createBill);

// GET ALL BILLS
router.get("/", async (req, res) => {
  try{
    const r = await pool.query(`
      SELECT 
        b.bill_id,
        b.bill_number,
        b.total_amount,
        b.payment_mode,
        b.created_at,
        b.customer_id,
        c.name AS customer_name
      FROM bills b
      LEFT JOIN customers c
      ON b.customer_id = c.customer_id
      ORDER BY b.created_at DESC
    `);

    res.json(r.rows);
  } catch(err){
    console.log(err);
    res.status(500).json({error:"Failed to fetch bills"});
  }
});

// GET SINGLE BILL WITH ITEMS
router.get("/:id", async (req, res) => {
  try {
    const billId = Number(req.params.id);
    if (!billId) {
      return res.status(400).json({ error: "Invalid bill id" });
    }

    const billRes = await pool.query(
      `
      SELECT 
        b.bill_id,
        b.bill_number,
        b.total_amount,
        b.payment_mode,
        b.created_at,
        b.customer_id,
        c.name AS customer_name
      FROM bills b
      LEFT JOIN customers c
      ON b.customer_id = c.customer_id
      WHERE b.bill_id = $1
      `,
      [billId]
    );

    if (!billRes.rows.length) {
      return res.status(404).json({ error: "Bill not found" });
    }

    const itemsRes = await pool.query(
      `
      SELECT 
        bi.item_id,
        bi.quantity,
        bi.price,
        i.name
      FROM bill_items bi
      LEFT JOIN items i
      ON bi.item_id = i.item_id
      WHERE bi.bill_id = $1
      ORDER BY bi.item_id ASC
      `,
      [billId]
    );

    res.json({
      ...billRes.rows[0],
      items: itemsRes.rows,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to fetch bill" });
  }
});

module.exports = router;
