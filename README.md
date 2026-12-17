# 🚦 NetSentinel
### HTTP Server Monitoring & Multi-Region Analytics Platform

![React](https://img.shields.io/badge/Frontend-React.js-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/API-Express.js-000000?logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1?logo=mysql&logoColor=white)
![Recharts](https://img.shields.io/badge/Charts-Recharts-8884d8)
![REST API](https://img.shields.io/badge/Architecture-REST%20API-orange)

> **Monitor. Measure. Record. Analyze.**

NetSentinel is a web-based HTTP server monitoring and analytics platform that tracks server availability, HTTP status codes, response times, and monitoring history through a centralized dashboard.

It also includes a **Multi-Region Monitoring System** that collects server health information from monitoring agents operating across different regions, helping compare availability and response performance geographically.

---

## ✨ Key Features

### 🖥️ Server Monitoring
- Register servers using their name and URL.
- Perform automated HTTP health checks.
- Detect Online, Offline, and Unhealthy server states.
- Track HTTP status codes and response times.
- Handle request failures and timeouts.
- Store monitoring history in MySQL.

### 🌍 Multi-Region Monitoring
- Monitor registered servers through regional monitoring agents.
- Support India, Singapore, and USA monitoring regions.
- Collect health-check results from independent agents.
- Track regional server availability.
- Compare average response times across regions.
- Display region-wise monitoring statistics.
- Automatically refresh dashboard data.

### 📊 Monitoring Dashboard
- Server availability overview.
- Online and offline server counts.
- Monitoring records and statistics.
- Response-time analytics.
- Monitoring history and logs.
- Dark mode support.

### 📈 Analytics
- Average response time.
- Server availability statistics.
- Historical monitoring information.
- Regional response-time comparison.
- Interactive charts using Recharts.

### 📝 Monitoring Logs
Each monitoring record can contain:
- Server ID
- Region (for regional checks)
- Server status
- HTTP status code
- Response time
- Error message
- Check timestamp

---

## 🏗️ System Architecture

```text
                 NETSENTINEL DASHBOARD
                          |
                     React.js
                          |
                     Axios / HTTP
                          |
                  Node.js + Express
                          |
              +-----------+-----------+
              |           |           |
          Server API   Region API  Analytics API
              |           |
              |      Regional Agents
              |           |
              |    +------+------+
              |    |      |      |
              |  India Singapore USA
              |    |      |      |
              |    +------+------+
              |           |
              |     HTTP Health Checks
              |           |
              |      Target Servers
              |           |
              +-----------+
                          |
                      MySQL DB
                          |
                Monitoring Analytics
                          |
                   React Dashboard
```

## 🌍 Multi-Region Monitoring Workflow

```text
             Central NetSentinel Backend
                         |
                 Registered Servers
                         |
             +-----------+-----------+
             |           |           |
          India      Singapore      USA
           Agent        Agent       Agent
             |           |           |
          HTTP         HTTP         HTTP
          Checks       Checks       Checks
             |           |           |
             +-----------+-----------+
                         |
                  Monitoring Results
                         |
                Regional Monitoring API
                         |
                      MySQL
                         |
                Regional Statistics
                         |
                Dashboard Analytics
```

The agents send monitoring results to the central backend. The dashboard uses the collected data to display regional availability and response-time comparisons.

**Note:** The current India, Singapore, and USA agents can be run locally for demonstration. For actual geographically distributed monitoring, deploy the agents on cloud servers in their respective regions.

---

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, HTML5, CSS3 |
| API Communication | Axios, REST APIs |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Monitoring | Node.js HTTP monitoring agents |
| Tools | Git, GitHub, Postman, VS Code |
| Containerization | Docker (basic) |

---

## 🔄 Automated Monitoring

NetSentinel follows an automated monitoring cycle:

1. Fetch registered servers.
2. Send HTTP health-check requests.
3. Measure response time.
4. Determine server status.
5. Submit monitoring results.
6. Store results in MySQL.
7. Update dashboard analytics.

---

## 🔌 API Endpoints

### Server APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/servers` | Fetch registered servers |
| POST | `/api/servers` | Add a server |
| GET | `/api/logs` | Fetch monitoring logs |
| GET | `/api/stats` | Fetch dashboard statistics |
| GET | `/api/analytics` | Fetch analytics data |

### Regional Monitoring APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/region/servers` | Fetch servers for monitoring agents |
| POST | `/api/region/results` | Submit regional health-check results |
| GET | `/api/region/stats` | Fetch regional monitoring statistics |

---

## 📁 Project Structure

```text
NetSentinel/
│
├── src/
│   ├── App.jsx
│   ├── App.css
│   └── ...
│
├── backend/
│   ├── routes/
│   │   ├── serverRoutes.js
│   │   └── regionRoutes.js
│   ├── services/
│   │   └── monitorService.js
│   ├── db.js
│   ├── server.js
│   └── package.json
│
├── monitoring-agent/
│   ├── agent.js
│   ├── package.json
│   └── .env
│
├── public/
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/Aartigarg446/NetSentinel.git
cd NetSentinel
```

### 2. Database Setup

Create a MySQL database named `netsentinel`.

Configure the required database tables before starting the application.

### 3. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=netsentinel
PROBE_SECRET=your_secure_shared_secret
```

Configure SSL according to your MySQL server configuration.

Start the backend:

```bash
node server.js
```

Backend runs on:

`http://localhost:5000`

### 4. Frontend Setup

Open another terminal in the project root:

```bash
npm install
npm run dev
```

Open the local URL displayed by Vite.

### 5. Monitoring Agent Setup

Open another terminal:

```bash
cd monitoring-agent
npm install
```

