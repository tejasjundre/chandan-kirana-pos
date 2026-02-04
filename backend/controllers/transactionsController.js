const service = require("../services/transactionsService");

exports.debit = async (req, res) => {
  try {
    const { customer_id, amount, note } = req.body;
    const amt = Number(amount);
    if (!customer_id || !amt || amt <= 0) {
      return res.status(400).json({ error: "Invalid customer or amount" });
    }
    const txn = await service.addTransaction(customer_id, "DEBIT", amt, note);
    res.json(txn);
  } catch (err) {
    console.error(err);
    if (err.code === "INSUFFICIENT_BALANCE") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: "Debit failed" });
  }
};

exports.credit = async (req, res) => {
  try {
    const { customer_id, amount, note } = req.body;
    const amt = Number(amount);
    if (!customer_id || !amt || amt <= 0) {
      return res.status(400).json({ error: "Invalid customer or amount" });
    }
    const txn = await service.addTransaction(customer_id, "CREDIT", amt, note);
    res.json(txn);
  } catch (err) {
    if (err.code === "INSUFFICIENT_BALANCE") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: "Credit failed" });
  }
};

exports.getLedger = async (req, res) => {
  const data = await service.getLedger(req.params.id);
  res.json(data);
};
