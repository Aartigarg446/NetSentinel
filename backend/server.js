require("dotenv").config();
const express = require("express");
const cors = require("cors");
const serverRoutes = require("./routes/serverRoutes");
const { startMonitoring } = require("./services/monitorService");
const regionRoutes = require("./routes/regionRoutes");


require("./db");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/region", regionRoutes);

app.use("/api", serverRoutes);
app.get("/api/direct-test", (req, res) => {
  res.json({
    message: "Direct route is working"
  });
});


app.get("/api/health", (req, res) => {
  res.json({
    message: "NetSentinel Backend Running"
  });
});
startMonitoring();

app.listen(5000, () => {
  console.log("Server running on port 5000");
});