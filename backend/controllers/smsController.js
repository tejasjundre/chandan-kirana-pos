const smsService = require("../services/smsService");

exports.sendSms = async (req, res) => {
  try {
    const { phone, message } = req.body || {};
    const result = await smsService.sendSms({ phone, message });
    res.json({ success: true, provider: result.provider });
  } catch (err) {
    console.error("SMS error", err);
    res.status(400).json({ error: err.message || "SMS failed" });
  }
};
