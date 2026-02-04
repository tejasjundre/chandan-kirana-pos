const service = require("../services/customersService");

async function createCustomer(req, res) {
  try {
    console.log("REQ BODY ===>", req.body); // 🔥 ADD THIS

    const customer = await service.createCustomer(req.body);
    res.status(201).json(customer);
  } catch (err) {
    console.error("CREATE CUSTOMER ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
}


async function getCustomers(req, res) {
  try {
    const search = req.query.search;
    const customers = await service.getCustomers(search);
    res.json(customers);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch customers" });
  }
}

async function getCustomerById(req, res) {
  try {
    const customer = await service.getCustomerById(req.params.id);
    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }
    res.json(customer);
  } catch (err) {
    res.status(500).json({ error: "Error fetching customer" });
  }
}

async function getCustomerBalance(req, res) {
  try {
    const balance = await service.getCustomerBalance(req.params.id);
    res.json({ balance });
  } catch (err) {
    res.status(500).json({ error: "Failed to get balance" });
  }
}

module.exports = {
  createCustomer,
  getCustomers,
  getCustomerById,
  getCustomerBalance,
};
