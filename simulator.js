const mqtt = require("mqtt");
const client = mqtt.connect("mqtt://192.168.0.249:1883");

client.on("connect", () => {
  console.log("🌱 Simulator running");

  setInterval(() => {
    client.publish("farm/1/sensor/soil", String(Math.floor(Math.random()*60)));
    // client.publish("farm/1/sensor/temperature", String(25+Math.random()*10));
    // client.publish("farm/1/sensor/humidity", String(60+Math.random()*20));
  }, 3000);
});