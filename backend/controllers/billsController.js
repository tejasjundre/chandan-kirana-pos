const service = require("../services/billsService");

exports.createBill = async (req,res)=>{
  try {
    const bill = await service.createBill(req.body);
    res.json(bill);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message || "Failed to create bill" });
  }
};
