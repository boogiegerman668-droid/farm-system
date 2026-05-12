const express = require("express");
const mqtt = require("mqtt");
const cors = require("cors");
const path = require("path");
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// MQTT CONNECT
const client = mqtt.connect("mqtt:// 192.168.0.102:1883");

// FARM DATA
let farmData = {
  soil: 0,
  temperature: 0,
  humidity: 0,
  irrigation: "OFF"
};

// MQTT LISTENER
client.on("connect", () => {
  console.log("✅ MQTT Connected");

  client.subscribe("farm/+/sensor/#");
});

// RECEIVE MQTT DATA
client.on("message", (topic, message) => {
  const value = parseFloat(message.toString());
console.log(value);

  if (topic.includes("soil")) farmData.soil = value;
  if (topic.includes("temperature")) farmData.temperature = value;
  if (topic.includes("humidity")) farmData.humidity = value;

  // AUTO IRRIGATION
  // if (farmData.soil < 30) {
  //   farmData.irrigation = "ON";
  //   client.publish("farm/actuator/irrigation", "ON");
  // } else {
  //   farmData.irrigation = "OFF";
  //   client.publish("farm/actuator/irrigation", "OFF");
  // }

  // SAVE TO SQLITE (SAFE insert, no crash)
  db.run(
    `INSERT INTO sensor_data (soil, temperature, humidity, irrigation)
     VALUES (?, ?, ?, ?)`,
    [farmData.soil, farmData.temperature, farmData.humidity, farmData.irrigation],
    (err) => {
      if (err) console.log("DB insert error:", err.message);
    }
  );
});

// LOGIN
// LOGIN (WITH ROLE)
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  db.get(
    `SELECT * FROM users WHERE username = ? AND password = ?`,
    [username, password],
    (err, row) => {

      if (row) {
        res.json({ 
          success: true, 
          user: row 
        });
      } else {
        res.json({ success: false });
      }

    }
  );
});

// LIVE DATA (MQTT OUTPUT)
app.get("/api/data", (req, res) => {
  res.json(farmData);
});

// HISTORY
app.get("/api/history", (req, res) => {
  db.all(
    `SELECT * FROM sensor_data ORDER BY timestamp DESC LIMIT 50`,
    (err, rows) => {
      res.json(rows || []);
    }
  );
});

// ROUTES
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "login.html"));
});

app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(__dirname, "dashboard.html"));
});

app.get("/user-dashboard", (req, res) => {
  res.sendFile(path.join(__dirname, "user-dashboard.html"));
});

// ========== FARM COST SAVE ==========
app.post("/api/farm-input", (req, res) => {
  const {
    user_id,
    username,
    crop,
    hectares,
    fertilizer,
    herbicide,
    insecticide,
    total_cost
  } = req.body;

  const yield_est = hectares * 5;

  db.run(
    `INSERT INTO farm_inputs 
    (user_id, username, crop, hectares, fertilizer, herbicide, insecticide, estimated_yield, total_cost)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      user_id || 0,
      username,
      crop,
      hectares,
      fertilizer,
      herbicide,
      insecticide,
      yield_est,
      total_cost
    ],
    (err) => {
      if (err) {
        console.log(err.message);
        return res.json({ success: false });
      }
      res.json({ success: true });
    }
  );
});


// GET ALL FARM INPUTS (FOR ADMIN)
app.get("/api/farm-inputs", (req, res) => {
  db.all(
    `SELECT * FROM farm_inputs ORDER BY created_at DESC`,
    (err, rows) => {
      if (err) return res.json([]);
      res.json(rows);
    }
  );
});

// START
app.listen(3000, () => {
  console.log("🚀 Server running at http://localhost:3000");

  
});