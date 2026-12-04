#include <WiFiS3.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

// WiFi configuration
const char* ssid = "iPhone de Fer";
const char* password = "720776Oneida";

// MQTT configuration
const char* mqttServer = "172.20.10.2";
const int mqttPort = 1883;

WiFiClient wifiClient;
PubSubClient mqtt(wifiClient);

unsigned long lastConnectionAttempt = 0;
unsigned long lastPublish = 0;

// Publish sensor readings
void publishSensor(
  int deviceId,
  const char* measurement,
  float value,
  const char* unit
) {
  if (!mqtt.connected()) return;

  JsonDocument doc;

  doc["device_id"] = deviceId;
  doc["measurement_type"] = measurement;
  doc["reading_value"] = value;
  doc["unit"] = unit;

  char topic[64];
  char payload[256];

  snprintf(
    topic, sizeof(topic),
    "dreamhouse/sensors/%d", deviceId
  );

  serializeJson(doc, payload);
  mqtt.publish(topic, payload);
}

// Receive MQTT commands
void mqttCallback(
  char* topic,
  byte* payload,
  unsigned int length
) {
  Serial.print("Command received: ");
  Serial.println(topic);

  JsonDocument doc;

  if (deserializeJson(doc, payload, length)) {
    Serial.println("Invalid JSON");
    return;
  }

  serializeJson(doc, Serial);
  Serial.println();
}

// Maintain connectivity
void maintainConnection() {
  if (millis() - lastConnectionAttempt < 5000) {
    return;
  }

  lastConnectionAttempt = millis();

  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Connecting to WiFi...");
    WiFi.begin(ssid, password);
    return;
  }

  if (!mqtt.connected()) {
    Serial.println("Connecting to MQTT...");

    if (mqtt.connect("dreamhouse-arduino-test")) {
      Serial.println("MQTT Connected");
      mqtt.subscribe("dreamhouse/commands/#", 1);
    }
  }
}

void setup() {
  Serial.begin(115200);

  mqtt.setServer(mqttServer, mqttPort);
  mqtt.setCallback(mqttCallback);
  mqtt.setBufferSize(512);
  mqtt.setSocketTimeout(2);

  WiFi.begin(ssid, password);
}

void loop() {
  maintainConnection();
  mqtt.loop();

  // Temporary test reading
  if (mqtt.connected() &&
      millis() - lastPublish >= 5000) {

    lastPublish = millis();

    publishSensor(10, "Temperature", 26.5, "C");

    Serial.println("Test temperature published");
  }
}