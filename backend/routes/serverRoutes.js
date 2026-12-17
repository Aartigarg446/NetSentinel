
const express = require("express");
const router = express.Router();

const db = require("../db");
const { checkServer } = require("../services/monitorService");

// Add a new server
router.post("/servers", (req, res) => {
  const { name, url } = req.body;

  if (!name || !url) {
    return res.status(400).json({
      message: "Name and URL are required"
    });
  }

  const sql = "INSERT INTO servers (name, url) VALUES (?, ?)";

  db.query(sql, [name, url], (err, result) => {
    if (err) {
      console.error("Add server SQL error:", err.message);

      return res.status(500).json({
        message: "Failed to add server",
        error: err.message
      });
    }

    res.status(201).json({
      message: "Server added successfully",
      serverId: result.insertId
    });
  });
});

// Test server routes
router.get("/test", (req, res) => {
  res.json({
    message: "Server routes are working"
  });
});

// Get all servers and their latest monitoring status
router.get("/servers", (req, res) => {
  const sql = `
    SELECT
      s.*,
      (
        SELECT ml.status
        FROM monitoring_logs ml
        WHERE ml.server_id = s.id
        ORDER BY ml.checked_at DESC
        LIMIT 1
      ) AS status,
      (
        SELECT ml.response_time
        FROM monitoring_logs ml
        WHERE ml.server_id = s.id
        ORDER BY ml.checked_at DESC
        LIMIT 1
      ) AS response_time
    FROM servers s
    ORDER BY s.id ASC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Servers SQL error:", err.message);

      return res.status(500).json({
        message: "Failed to fetch servers",
        error: err.message
      });
    }

    res.json(results);
  });
});

// Check a URL manually and save its monitoring result
router.get("/monitor", async (req, res) => {
  const { url } = req.query;

  if (!url) {
    return res.status(400).json({
      message: "URL is required"
    });
  }

  try {
    const result = await checkServer(url);

    // Save only when a server with ID 1 exists.
    // This route retains the original behavior of using server ID 1.
    const sql = `
      INSERT INTO monitoring_logs
      (server_id, status, status_code, response_time)
      VALUES (?, ?, ?, ?)
    `;

    db.query(
      sql,
      [1, result.status, result.statusCode, result.responseTime],
      (err) => {
        if (err) {
          console.error("Manual monitoring log SQL error:", err.message);
        }
      }
    );

    res.json(result);
  } catch (err) {
    console.error("Manual monitoring error:", err.message);

    res.status(500).json({
      message: "Monitoring request failed",
      error: err.message
    });
  }
});

// Get the latest 10 monitoring logs
router.get("/logs", (req, res) => {
  const sql = `
    SELECT
      monitoring_logs.*,
      servers.name,
      servers.url
    FROM monitoring_logs
    JOIN servers
      ON monitoring_logs.server_id = servers.id
    ORDER BY monitoring_logs.checked_at DESC
    LIMIT 10
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Logs SQL error:", err.message);

      return res.status(500).json({
        message: "Failed to fetch monitoring logs",
        error: err.message
      });
    }

    res.json(results);
  });
});

// Get monitoring analytics
router.get("/analytics", (req, res) => {
  const sql = `
    SELECT
      servers.name,
      monitoring_logs.response_time,
      monitoring_logs.checked_at
    FROM monitoring_logs
    JOIN servers
      ON monitoring_logs.server_id = servers.id
    ORDER BY monitoring_logs.checked_at DESC
    LIMIT 20
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Analytics SQL error:", err.message);

      return res.status(500).json({
        message: "Failed to fetch analytics data",
        error: err.message
      });
    }

    res.json(results);
  });
});

// Get dashboard statistics
router.get("/stats", (req, res) => {
  const sql = `
    SELECT
      COUNT(*) AS totalRequests,
      COALESCE(ROUND(AVG(response_time), 0), 0) AS avgResponseTime,
      (
        SELECT COUNT(*)
        FROM servers s
        WHERE (
          SELECT ml.status
          FROM monitoring_logs ml
          WHERE ml.server_id = s.id
          ORDER BY ml.checked_at DESC
          LIMIT 1
        ) = 'Online'
      ) AS onlineServers,
      (
        SELECT COUNT(*)
        FROM servers s
        WHERE (
          SELECT ml.status
          FROM monitoring_logs ml
          WHERE ml.server_id = s.id
          ORDER BY ml.checked_at DESC
          LIMIT 1
        ) = 'Offline'
      ) AS offlineServers
    FROM monitoring_logs
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Stats SQL error:", err.message);

      return res.status(500).json({
        message: "Failed to fetch dashboard statistics",
        error: err.message
      });
    }

    res.json(
      results[0] || {
        totalRequests: 0,
        avgResponseTime: 0,
        onlineServers: 0,
        offlineServers: 0
      }
    );
  });
});

module.exports = router;
