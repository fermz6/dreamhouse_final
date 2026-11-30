
import axios from "axios";

// Configure FastAPI connection
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 5000,
});

// Get all rooms
export const getRooms = async () => {
  const response = await api.get("/rooms");
  return response.data;
};

// Get all devices
export const getDevices = async () => {
  const response = await api.get("/devices");
  return response.data;
};

// Get sensors
export const getSensors = async () => {
  const response = await api.get("/sensors");
  return response.data;
};

// Get current actuator states
export const getActuators = async () => {
  const response = await api.get("/actuators");
  return response.data;
};

// Get sensor readings
export const getSensorReadings = async (
  deviceId = null,
  limit = 100
) => {
  const response = await api.get("/sensor-readings", {
    params: {
      device_id: deviceId,
      limit: limit,
    },
  });

  return response.data;
};

// Get actuator history
export const getActuatorHistory = async (
  deviceId = null,
  limit = 100
) => {
  const response = await api.get("/actuator-history", {
    params: {
      device_id: deviceId,
      limit: limit,
    },
  });

  return response.data;
};

// Get command history
export const getCommands = async () => {
  const response = await api.get("/commands");
  return response.data;
};

// Send a command to an actuator
export const sendCommand = async (
  deviceId,
  valueCommand,
  userId = null
) => {
  const response = await api.post("/commands", {
    device_id: deviceId,
    user_id: userId,
    value_command: valueCommand,
  });

  return response.data;
};

export default api;
