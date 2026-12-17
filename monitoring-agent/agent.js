
require("dotenv").config();

const API = process.env.CENTRAL_API_URL;
const SECRET = process.env.PROBE_SECRET;
const REGION = process.env.REGION;

let isRunning = false;

async function checkServer(server) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  const startTime = Date.now();

  try {
    const response = await fetch(server.url, {
      method: "GET",
      signal: controller.signal,
      redirect: "manual"
    });

    return {
      server_id: server.id,
      region: REGION,
      status: response.ok ? "Online" : "Unhealthy",
      status_code: response.status,
      response_time: Date.now() - startTime,
      error_message: null
    };
  } catch (error) {
    return {
      server_id: server.id,
      region: REGION,
      status: "Offline",
      status_code: null,
      response_time: Date.now() - startTime,
      error_message: error.message
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function runMonitoring() {
  if (isRunning) return;
  isRunning = true;

  try {
    const response = await fetch(`${API}/api/region/servers`, {
      headers: {
        "x-probe-secret": SECRET
      }
    });

    if (!response.ok) {
      throw new Error("Backend connection failed: " + response.status);
    }

    const servers = await response.json();

    for (const server of servers) {
      const result = await checkServer(server);

      const saved = await fetch(`${API}/api/region/results`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-probe-secret": SECRET
        },
        body: JSON.stringify(result)
      });

      if (!saved.ok) {
        console.log("Result save failed:", await saved.text());
      } else {
        console.log(
          `${REGION} | ${server.name} | ${result.status} | ${result.response_time} ms`
        );
      }
    }
  } catch (error) {
    console.error("Monitoring error:", error.message);
  } finally {
    isRunning = false;
  }
}

console.log(`NetSentinel Agent Started: ${REGION}`);

runMonitoring();
setInterval(runMonitoring, 30000);
