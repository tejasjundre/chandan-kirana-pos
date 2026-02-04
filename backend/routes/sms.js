const express = require("express");
const router = express.Router();
const controller = require("../controllers/smsController");

router.post("/send", controller.sendSms);

module.exports = router;
