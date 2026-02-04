const pool = require("../db");

// Generate account code like CK001
async function generateAccountCode() {
  const result = await pool.query(
    "SELECT COUNT(*) FROM customers"
  );
  const count = parseInt(result.rows[0].count) + 1;
  return `CK${String(count).padStart(3, "0")}`;
}

async function createCustomer(data) {
  const { name, phone, address, opening_balance } = data;

  const accountCode = await generateAccountCode();

  const result = await pool.query(
    `INSERT INTO customers (account_code, name, phone, address, opening_balance)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [accountCode, name, phone, address, opening_balance || 0]
  );

  return result.rows[0];
}

async function getCustomers(search) {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM customers
       WHERE name ILIKE $1 OR phone ILIKE $1
       ORDER BY customer_id DESC`,
      [`%${search}%`]
    );
    return result.rows;
  }

  const result = await pool.query(
    "SELECT * FROM customers ORDER BY customer_id DESC"
  );
  return result.rows;
}

async function getCustomerById(id) {
  const result = await pool.query(
    "SELECT * FROM customers WHERE customer_id = $1",
    [id]
  );
  return result.rows[0];
}

async function getCustomerBalance(customerId) {
  const result = await pool.query(
    `SELECT balance_after
     FROM transactions
     WHERE customer_id = $1
     ORDER BY transaction_id DESC
     LIMIT 1`,
    [customerId]
  );

  if (result.rows.length === 0) return 0;
  return result.rows[0].balance_after;
}

module.exports = {
  createCustomer,
  getCustomers,
  getCustomerById,
  getCustomerBalance,
};
