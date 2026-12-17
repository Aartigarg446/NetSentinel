import axios from "axios";
import { useEffect, useState } from "react";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import "./App.css";

function App() {
  const [servers, setServers] = useState([])
  const [stats, setStats] = useState({});
  const [regionalStats, setRegionalStats] = useState([]);
  const [logs, setLogs] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [serverName, setServerName] = useState("");
  const [serverUrl, setServerUrl] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [darkMode, setDarkMode] = useState(false);

  const addServer = () => {
    if (!serverName || !serverUrl) {
      alert("Please enter server name and URL");
      return;
    }

    try {
      new URL(serverUrl);
    } catch {
      alert("Please enter a valid URL");
      return;
    }

    axios
      .post("http://localhost:5000/api/servers", {
    name: serverName,
        url: serverUrl
      })
      .then((response) => {
        console.log(response.data);

        setServerName("");
        setServerUrl("");

        axios
         .get("http://localhost:5000/api/servers")
          .then((response) => {
            setServers(response.data);
          })
          .catch((error) => {
            console.error("Failed to refresh servers:", error);
          });
      })
      .catch((error) => {
        console.error("Failed to add server:", error);
        alert("Failed to add server. Please check the backend.");
      });
  };

  const openAdminProfile = () => {
    setActivePage("Profile");
  };

  const handleLogout = () => {
    const confirmed = window.confirm(
      "Logout is a UI action in this demo because NetSentinel does not have authentication yet. Continue?"
    );

    if (confirmed) {
      setActivePage("Dashboard");
      alert("Demo session ended.");
    }
  };

  useEffect(() => {
    const clockInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(clockInterval);
  }, []);

  useEffect(() => {
    const fetchDashboardData = () => {
      // Fetch servers
      axios
        .get("http://localhost:5000/api/servers")
        .then((response) => {
          setServers(response.data);
        })
        .catch((error) => {
          console.error("Failed to fetch servers:", error);
          alert("Failed to load servers. Please check the backend.");
        });

      // Fetch logs
      axios
      .get("http://localhost:5000/api/logs")
        .then((response) => {
          setLogs(response.data);
        })
        .catch((error) => {
          console.error("Failed to fetch logs:", error);
          alert("Failed to load monitoring logs. Please check the backend.");
        });

      // Fetch dashboard statistics
      axios
       .get("http://localhost:5000/api/stats")
        .then((response) => {
          setStats(response.data);
        })
        .catch((error) => {
          console.error("Failed to fetch stats:", error);
          alert("Failed to load dashboard statistics. Please check the backend.");
        });
        // Fetch regional monitoring statistics
axios
  .get("http://localhost:5000/api/region/stats")
  .then((response) => {
    setRegionalStats(response.data);
  })
  .catch((error) => {
    console.error("Failed to fetch regional stats:", error);
  });

      // Fetch analytics
      axios
        .get("http://localhost:5000/api/analytics")
        .then((response) => {
          setAnalytics([...response.data].reverse());
        })
        .catch((error) => {
          console.error("Failed to fetch analytics:", error);
          alert("Failed to load analytics data. Please check the backend.");
        });
    };

    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`app ${darkMode ? "dark-mode" : ""}`}>

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-shield">
            <span>✓</span>
          </div>

          <div className="brand-text">
            <h2>NetSentinel</h2>
            <p>Monitor · Analyze · Stay Online</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <p
            className={activePage === "Dashboard" ? "active" : ""}
            onClick={() => setActivePage("Dashboard")}
          >
            <span className="nav-icon">⌂</span>
            <span>Dashboard</span>
          </p>

          <p
            className={activePage === "Servers" ? "active" : ""}
            onClick={() => setActivePage("Servers")}
          >
            <span className="nav-icon">▤</span>
            <span>Servers</span>
          </p>

          <p
            className={activePage === "Logs" ? "active" : ""}
            onClick={() => setActivePage("Logs")}
          >
            <span className="nav-icon">≡</span>
            <span>Logs</span>
          </p>

          <p
            className={activePage === "Analytics" ? "active" : ""}
            onClick={() => setActivePage("Analytics")}
          >
            <span className="nav-icon">▥</span>
            <span>Analytics</span>
          </p>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-footer">
            <div className="admin-profile" onClick={openAdminProfile}>
              <div className="footer-avatar">A</div>
              <div className="admin-info">
                <strong>Admin</strong>
                <small>admin@netsentinel.com</small>
              </div>
            </div>

            <div className="logout-item" onClick={handleLogout}>
              <span className="logout-icon">↪</span>
              <span>Logout</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main">

        <div className="topbar">
          <div className="topbar-spacer"></div>

          <div className="topbar-right">
            <button
              className="theme-toggle"
              onClick={() => setDarkMode((value) => !value)}
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? "☀" : "◐"}
            </button>

            <div className="topbar-divider"></div>

            <div className="date-time">
              <strong>
                {currentTime.toLocaleDateString("en-US", {
                  month: "short",
                  day: "2-digit",
                  year: "numeric"
                })}
              </strong>
              <span>
                {currentTime.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Servers Page */}
        {activePage === "Servers" && (
          <section className="servers-page">

            <div className="servers-header">
              <div>
                <h1>Servers</h1>
                <p>
                  Monitor availability and response performance of your servers.
                </p>
              </div>

              <div className="server-count">
                <span>{servers.length}</span>
                <small>Monitored</small>
              </div>
            </div>

            <div className="servers-panel">

              <div className="servers-table-header">
                <span>SERVER</span>
                <span>ENDPOINT</span>
                <span>STATUS</span>
                <span>RESPONSE TIME</span>
              </div>

              {servers.length === 0 ? (
                <div className="empty-servers">
                  <div className="empty-icon">+</div>
                  <h3>No servers added yet</h3>
                  <p>
                    Add a server from the Dashboard to start monitoring.
                  </p>
                </div>
              ) : (
                servers.map((server) => (
                  <div className="server-item" key={server.id}>

                    <div className="server-info">
                      <div className="server-icon">
                        {server.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h3>{server.name}</h3>
                        <span>Server ID #{server.id}</span>
                      </div>
                    </div>

                    <div className="server-url">
                      {server.url}
                    </div>

                    <div>
                      <span
                        className={
                          server.status === "Online"
                            ? "status-badge online"
                            : "status-badge offline"
                        }
                      >
                        <span className="status-dot"></span>
                        {server.status || "Checking..."}
                      </span>
                    </div>

                    <div className="response-time">
                      <strong>{server.response_time || 0} ms</strong>
                      <span>Latest check</span>
                    </div>

                  </div>
                ))
              )}

            </div>
          </section>
        )}

        {/* Logs Page */}
        {activePage === "Logs" && (
          <section className="logs-page">
            <div className="logs-header">
              <div>
                <h1>Monitoring Logs</h1>
                <p>Recent server health checks and response metrics.</p>
              </div>

              <div className="logs-count">
                <span>{logs.length}</span>
                <small>Total Checks</small>
              </div>
            </div>

            <div className="logs-panel">
              <div className="logs-table-header">
                <span>SERVER</span>
                <span>STATUS</span>
                <span>HTTP</span>
                <span>RESPONSE</span>
                <span>CHECKED AT</span>
              </div>

              {logs.length === 0 ? (
                <div className="empty-logs">
                  <div className="empty-log-icon">≡</div>
                  <h3>No monitoring logs yet</h3>
                  <p>Logs will appear automatically after the first server check.</p>
                </div>
              ) : (
                logs.map((log) => (
                  <div className="log-item" key={log.id}>
                    <div className="log-server">
                      <div className="log-icon">
                        {log.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h3>{log.name}</h3>
                        <p>{log.url}</p>
                      </div>
                    </div>

                    <div>
                      <span
                        className={
                          log.status === "Online"
                            ? "log-status online"
                            : "log-status offline"
                        }
                      >
                        <span className="log-status-dot"></span>
                        {log.status}
                      </span>
                    </div>

                    <div>
                      <span
                        className={
                          log.status_code
                            ? "http-badge success"
                            : "http-badge"
                        }
                      >
                        {log.status_code ? log.status_code : "—"}
                      </span>
                    </div>

                    <div className="log-response">
                      <strong>{log.response_time || 0} ms</strong>
                      <span>response</span>
                    </div>

                    <div className="log-time">
                      {log.checked_at
                        ? new Date(log.checked_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit"
                          })
                        : "—"}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* Analytics Page */}
        {activePage === "Analytics" && (
          <section className="panel">
            <h2>Response Time Analytics</h2>

            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={analytics}>
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis
                  dataKey="checked_at"
                  tickFormatter={(value) =>
                    new Date(value).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit"
                    })
                  }
                  interval="preserveStartEnd"
                />

                <YAxis />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="response_time"
                  stroke="#2563eb"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>

            <h2 style={{ marginTop: "30px" }}>
              Regional Response Time Comparison
              
            </h2>

            
<ResponsiveContainer width="100%" height={300}>
  <BarChart
    data={["India", "Singapore", "USA"].map((region) => {
      const rows = regionalStats.filter(
        (item) => item.region === region
      );

      const totalChecks = rows.reduce(
        (sum, item) => sum + Number(item.total_checks),
        0
      );

      const avgResponse = totalChecks
        ? rows.reduce(
            (sum, item) =>
              sum +
              Number(item.avg_response_time) *
                Number(item.total_checks),
            0
          ) / totalChecks
        : 0;

      return {
        region,
        avgResponse: Number(avgResponse.toFixed(2))
      };
    })}
  >
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="region" />
    <YAxis />
    <Tooltip
      formatter={(value) => [
        `${value} ms`,
        "Average Response Time"
      ]}
    />
    <Bar
  dataKey="avgResponse"
  name="Average Response Time"
  fill="#8b5cf6"
  radius={[8, 8, 0, 0]}
  label={{
    position: "top",
    formatter: (value) => `${value} ms`
  }}
/>
  </BarChart>
</ResponsiveContainer>


          </section>
        )}

        {/* Admin Profile Page */}
        {activePage === "Profile" && (
          <section className="profile-page">
            <div className="profile-header">
              <div>
                <h1>Admin Profile</h1>
                <p>Account information for the NetSentinel monitoring console.</p>
              </div>
            </div>

            <div className="profile-card">
              <div className="profile-avatar">A</div>

              <div className="profile-details">
                <h2>Admin</h2>
                <p>admin@netsentinel.com</p>
                <span className="profile-role">Administrator</span>
              </div>
            </div>

            <div className="profile-info-grid">
              <div className="profile-info-item">
                <span>ROLE</span>
                <strong>Administrator</strong>
              </div>

              <div className="profile-info-item">
                <span>ACCESS</span>
                <strong>Monitoring Dashboard</strong>
              </div>

              <div className="profile-info-item">
                <span>STATUS</span>
                <strong className="profile-online">
                  <i></i> Active
                </strong>
              </div>
            </div>

            <div className="profile-note">
              <strong>Authentication</strong>
              <p>
                This profile is currently a local UI profile. Real login/logout
                authentication can be connected later with JWT and a users table.
              </p>
            </div>
          </section>
        )}

        {/* Dashboard Page */}
        {activePage === "Dashboard" && (
          <>
            <section className="welcome-section">
              <div className="welcome-copy">
                <h1>
                  Welcome to <span>NetSentinel</span>
                </h1>
                <p>
                  Monitor your servers, track performance and stay informed in real-time.
                </p>
              </div>


            </section>

            {/* Statistics Cards */}
            <section className="cards">

              <div className="card dashboard-stat-card total-card">
                <div className="stat-icon blue-icon">▣</div>
                <div className="stat-content">
                  <span>Total Servers</span>
                  <h2>{servers.length}</h2>
                  <small>Currently monitored</small>
                </div>
              </div>

              <div className="card dashboard-stat-card online-card">
                <div className="stat-icon green-icon">●</div>
                <div className="stat-content">
                  <span>Online</span>
                  <h2>{stats.onlineServers || 0}</h2>
                  <small>
                    {servers.length
                      ? `${Math.round(((stats.onlineServers || 0) / servers.length) * 100)}% uptime`
                      : "0% uptime"}
                  </small>
                </div>
              </div>

              <div className="card dashboard-stat-card offline-card">
                <div className="stat-icon red-icon">●</div>
                <div className="stat-content">
                  <span>Offline</span>
                  <h2>{stats.offlineServers || 0}</h2>
                  <small>
                    {servers.length
                      ? `${Math.round(((stats.offlineServers || 0) / servers.length) * 100)}% downtime`
                      : "0% downtime"}
                  </small>
                </div>
              </div>

              <div className="card dashboard-stat-card response-card">
                <div className="stat-icon purple-icon">◷</div>
                <div className="stat-content">
                  <span>Avg. Response Time</span>
                  <h2>{stats.avgResponseTime || 0} ms</h2>
                  <small>Current average</small>
                </div>
              </div>

            </section>

{/* Multi-Region Monitoring */}
<section className="panel">
  <div className="dashboard-section-header">
    <div>
      <h2>Multi-Region Monitoring</h2>
      <p>Server health across global monitoring regions</p>
    </div>
    <span className="live-indicator">
      <span></span>
      Live Monitoring
    </span>
  </div>

  <div className="cards">
    {["India", "Singapore", "USA"].map((region) => {
      const regionData = regionalStats.filter(
        (item) => item.region === region
      );

      const getCount = (status) =>
        regionData.find((item) => item.status === status)
          ?.total_checks || 0;

      const avgResponse =
        regionData.length > 0
          ? (
              regionData.reduce(
                (sum, item) =>
                  sum +
                  Number(item.avg_response_time || 0) *
                    Number(item.total_checks),
                0
              ) /
              regionData.reduce(
                (sum, item) => sum + Number(item.total_checks),
                0
              )
            ).toFixed(2)
          : "0.00";

      return (
        <div className="card dashboard-stat-card" key={region}>
          <div className="stat-content">
            <span>{region}</span>
            <h2>{getCount("Online")}</h2>
            <small>Online checks</small>
            <p>Offline: {getCount("Offline")}</p>
            <p>Unhealthy: {getCount("Unhealthy")}</p>
            <p>Avg. Response: {avgResponse} ms</p>
          </div>
        </div>
      );
    })}
  </div>
</section>


            {/* Add Server */}
            <section className="panel" id="add-server-panel">
              <h2>Add Server</h2>

              <input
                type="text"
                placeholder="Server Name"
                value={serverName}
                onChange={(e) => setServerName(e.target.value)}
              />

              <input
                type="text"
                placeholder="Server URL"
                value={serverUrl}
                onChange={(e) => setServerUrl(e.target.value)}
              />

              <button onClick={addServer}>
                Add Server
              </button>
            </section>

            {/* Improved Server Status */}
            <section className="panel dashboard-server-panel">

              <div className="dashboard-section-header">
                <div>
                  <h2>Server Status</h2>
                  <p>Live availability and response performance</p>
                </div>

                <span className="live-indicator">
                  <span></span>
                  Live Monitoring
                </span>
              </div>

              <div className="dashboard-server-header">
                <span>SERVER</span>
                <span>STATUS</span>
                <span>RESPONSE</span>
              </div>

              {servers.length === 0 ? (
                <div className="empty-dashboard-servers">
                  <h3>No servers added yet</h3>
                  <p>Add a server above to start monitoring.</p>
                </div>
              ) : (
                servers.map((server) => (
                  <div
                    className="dashboard-server-row"
                    key={server.id}
                  >

                    <div className="dashboard-server-info">
                      <div className="dashboard-server-icon">
                        {server.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h3>{server.name}</h3>
                        <p>{server.url}</p>
                      </div>
                    </div>

                    <div>
                      <span
                        className={
                          server.status === "Online"
                            ? "dashboard-status online"
                            : "dashboard-status offline"
                        }
                      >
                        <span className="dashboard-status-dot"></span>
                        {server.status || "Checking..."}
                      </span>
                    </div>

                    <div className="dashboard-response">
                      <strong>
                        {server.response_time || 0} ms
                      </strong>
                      <span>latest check</span>
                    </div>

                  </div>
                ))
              )}

            </section>

            {/* Monitoring History */}
            <section className="panel monitoring-history-panel">

              <div className="history-section-header">
                <div>
                  <h2>Monitoring History</h2>
                  <p>Recent server checks and response performance</p>
                </div>

                <span className="history-count">
                  {logs.length} checks
                </span>
              </div>

              {logs.length === 0 ? (
                <div className="empty-history">
                  <div className="empty-history-icon">—</div>
                  <h3>No monitoring logs yet</h3>
                  <p>Logs will appear here after the first server check.</p>
                </div>
              ) : (
                <>
                  <div className="history-table-header">
                    <span>SERVER</span>
                    <span>STATUS</span>
                    <span>HTTP</span>
                    <span>RESPONSE</span>
                    <span>CHECKED AT</span>
                  </div>

                  {logs.map((log) => (
                    <div className="history-row" key={log.id}>

                      <div className="history-server">
                        <div className="history-server-icon">
                          {(log.name || "S").charAt(0).toUpperCase()}
                        </div>

                        <div className="history-server-info">
                          <strong>{log.name}</strong>
                          <span>{log.url}</span>
                        </div>
                      </div>

                      <div>
                        <span
                          className={
                            log.status === "Online"
                              ? "history-status online"
                              : "history-status offline"
                          }
                        >
                          <span className="history-status-dot"></span>
                          {log.status}
                        </span>
                      </div>

                      <div>
                        <span
                          className={
                            log.status_code
                              ? "http-badge success"
                              : "http-badge muted"
                          }
                        >
                          {log.status_code || "—"}
                        </span>
                      </div>

                      <div className="history-response">
                        <strong>{log.response_time || 0} ms</strong>
                        <span>response time</span>
                      </div>

                      <div className="history-time">
                        <strong>
                          {log.checked_at
                            ? new Date(log.checked_at).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit"
                              })
                            : "—"}
                        </strong>
                        <span>latest check</span>
                      </div>

                    </div>
                  ))}
                </>
              )}

            </section>

            {/* Response Time Analytics */}
            <section className="panel">
              <h2>Response Time Analytics</h2>

              <ResponsiveContainer
                width="100%"
                height={300}
              >
                <LineChart data={analytics}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="checked_at"
                    tickFormatter={(value) =>
                      new Date(value).toLocaleTimeString(
                        [],
                        {
                          hour: "2-digit",
                          minute: "2-digit"
                        }
                      )
                    }
                    interval="preserveStartEnd"
                  />

                  <YAxis />

                  <Tooltip />

                  <Line
                    type="monotone"
                    dataKey="response_time"
                    stroke="#2563eb"
                    strokeWidth={2}
                  />

                </LineChart>
              </ResponsiveContainer>
            </section>

          </>
        )}

      </main>
    </div>
  );
}

export default App;
