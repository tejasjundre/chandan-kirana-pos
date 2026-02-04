const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/transactionsController");

router.post("/debit", ctrl.debit);
router.post("/credit", ctrl.credit);
router.get("/customer/:id", ctrl.getLedger);

module.exports = router;
