console.log("🔥 THIS INDEX.JS IS RUNNING 🔥");

require("dotenv").config();
const express = require("express");
const cors = require("cors");

const customerRoutes = require("./routes/customers");
const transactionRoutes = require("./routes/transactions");
const billRoutes = require("./routes/bills");
const itemRoutes = require("./routes/items");
const smsRoutes = require("./routes/sms");

const app = express();
const http = require("http");
const socketHelper = require("./socket");

/**
 * 🔥 MIDDLEWARE FIRST
 */
app.use((req, res, next) => {
  console.log("➡️ Incoming request:", req.method, req.url);
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, true);
    },
    credentials: true,
  })
);

/**
 * 🔥 ROUTES AFTER MIDDLEWARE
 */
app.use("/api/customers", customerRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/sms", smsRoutes);


const PORT = 5000;
const server = http.createServer(app);

// initialize socket.io
const io = socketHelper.init(server);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
