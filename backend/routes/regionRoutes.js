
const express = require("express");
const router = express.Router();
const db = require("../db");

function verifyAgent(req, res, next) {
  const token = req.headers["x-probe-secret"];

  if (!process.env.PROBE_SECRET || token !== process.env.PROBE_SECRET) {
    return res.status(401).json({
      message: "Unauthorized agent"
    });
  }

  next();
}

// Get registered servers for monitoring agents
router.get("/servers", verifyAgent, async (req, res) => {
  try {
    const [servers] = await db.promise().query(
      "SELECT id, name, url FROM servers"
    );

    res.json(servers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get regional monitoring statistics for dashboard
router.get("/stats", async (req, res) => {
  try {
    const [stats] = await db.promise().query(`
      SELECT
        region,
        status,
        COUNT(*) AS total_checks,
        ROUND(AVG(response_time), 2) AS avg_response_time
      FROM regional_monitoring_logs
      WHERE checked_at >= NOW() - INTERVAL 5 MINUTE
      GROUP BY region, status
      ORDER BY region
    `);

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Receive monitoring results from agents
router.post("/results", verifyAgent, async (req, res) => {
  try {
    const {
      server_id,
      region,
      status,
      status_code,
      response_time,
      error_message
    } = req.body;

    const allowedRegions = ["India", "Singapore", "USA"];

    if (
      !server_id ||
      !allowedRegions.includes(region) ||
      !["Online", "Offline", "Unhealthy"].includes(status)
    ) {
      return res.status(400).json({
        message: "Invalid monitoring result"
      });
    }

    await db.promise().query(
      `INSERT INTO regional_monitoring_logs
      (server_id, region, status, status_code, response_time, error_message)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        server_id,
        region,
        status,
        status_code ?? null,
        response_time ?? null,
        error_message ?? null
      ]
    );

    res.json({ message: "Regional result saved successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
