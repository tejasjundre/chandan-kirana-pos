const pool = require("../db");

// Get last balance
async function getLastBalance(customerId, db = pool) {
  const result = await db.query(
    `SELECT balance_after
     FROM transactions
     WHERE customer_id=$1
     ORDER BY transaction_id DESC
     LIMIT 1`,
    [customerId]
  );

  return result.rows.length ? Number(result.rows[0].balance_after) : 0;
}

let hasNoteColumn = null;

async function detectNoteColumn(db = pool) {
  if (hasNoteColumn !== null) return hasNoteColumn;
  try {
    const r = await db.query(
      `SELECT 1
       FROM information_schema.columns
       WHERE table_schema = 'public'
         AND table_name = 'transactions'
         AND column_name = 'note'
       LIMIT 1`
    );
    hasNoteColumn = r.rows.length > 0;
  } catch (err) {
    hasNoteColumn = false;
  }
  return hasNoteColumn;
}

// Add transaction
async function addTransaction(customer_id, type, amount, note, db = pool) {
  const lastBalance = await getLastBalance(customer_id, db);

  if (type === "CREDIT" && amount > lastBalance) {
    const err = new Error("Insufficient balance for credit");
    err.code = "INSUFFICIENT_BALANCE";
    throw err;
  }

  let newBalance =
    type === "DEBIT"
      ? lastBalance + amount
      : lastBalance - amount;

  const safeNote = typeof note === "string" ? note.trim() : null;
  const canStoreNote = await detectNoteColumn(db);

  const result = await db.query(
    canStoreNote
      ? `INSERT INTO transactions
         (customer_id, transaction_type, amount, balance_after, note)
         VALUES ($1,$2,$3,$4,$5)
         RETURNING *`
      : `INSERT INTO transactions
         (customer_id, transaction_type, amount, balance_after)
         VALUES ($1,$2,$3,$4)
         RETURNING *`,
    canStoreNote
      ? [customer_id, type, amount, newBalance, safeNote || null]
      : [customer_id, type, amount, newBalance]
  );

  return result.rows[0];
}

// Get full ledger
async function getLedger(customerId) {
  const result = await pool.query(
    `SELECT * FROM transactions
     WHERE customer_id=$1
     ORDER BY transaction_id ASC`,
    [customerId]
  );

  return result.rows;
}

module.exports = {
  addTransaction,
  getLedger,
};
