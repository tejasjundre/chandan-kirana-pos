const pool = require("../db");
const txnService = require("./transactionsService");
const socketHelper = require("../socket");

exports.createBill = async (data) => {
  const { customer_id, items, payment_mode } = data;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    if (!customer_id) {
      throw new Error("Customer is required");
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("Bill items are required");
    }

    let total = 0;

    // 🔥 Get real prices from DB
    for (let it of items) {
      const qty = Number(it.quantity);
      if (!it.item_id || !qty || qty <= 0) {
        throw new Error("Invalid item quantity");
      }
      const r = await client.query(
        "SELECT price FROM items WHERE item_id=$1",
        [it.item_id]
      );

      if (!r.rows.length) {
        throw new Error(`Item not found: ${it.item_id}`);
      }

      const price = Number(r.rows[0].price);
      total += price * it.quantity;
      it.price = price; // store for bill_items
    }

    const billRes = await client.query(
      `INSERT INTO bills
       (bill_number, customer_id, total_amount, payment_mode)
       VALUES (concat('B', floor(random()*100000)), $1,$2,$3)
       RETURNING *`,
      [customer_id, total, payment_mode]
    );

    const bill = billRes.rows[0];

    // Save bill items
    for (let it of items) {
      await client.query(
        `INSERT INTO bill_items
         (bill_id,item_id,quantity,price)
         VALUES ($1,$2,$3,$4)`,
        [bill.bill_id, it.item_id, it.quantity, it.price]
      );
    }

    // Ledger update if udhari
    if (payment_mode === "UDHARI") {
      await txnService.addTransaction(
        customer_id,
        "DEBIT",
        total,
        null,
        client
      );
    }

    await client.query("COMMIT");

    // Emit inventory change event for realtime clients
    try {
      const io = socketHelper.getIo();
      if (io) {
        const updates = items.map((it) => ({
          item_id: it.item_id,
          quantity: it.quantity,
        }));
        io.emit("inventory:change", updates);
      }
    } catch (err) {
      console.error("Failed to emit inventory change", err);
    }

    return bill;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};
