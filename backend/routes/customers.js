const express = require("express");
const router = express.Router();
const controller = require("../controllers/customersController");

// Add customer
router.post("/", controller.createCustomer);

// List / search customers
router.get("/", controller.getCustomers);

// Get single customer
router.get("/:id", controller.getCustomerById);

// Get customer balance
router.get("/:id/balance", controller.getCustomerBalance);

module.exports = router;
