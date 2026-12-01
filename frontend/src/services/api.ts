import axios from "axios";

import type {
  Room,
  Device,
  Sensor,
  Actuator,
  SensorReading,
  ActuatorHistory,
  Command,
  CommandCreate,
} from "../types";

// Configure FastAPI connection
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 5000,
});

// Get all rooms
export const getRooms = async (): Promise<Room[]> => {
  const response = await api.get<Room[]>("/rooms");
  return response.data;
};

// Get all devices
export const getDevices = async (): Promise<Device[]> => {
  const response = await api.get<Device[]>("/devices");
  return response.data;
};

// Get sensors
export const getSensors = async (): Promise<Sensor[]> => {
  const response = await api.get<Sensor[]>("/sensors");
  return response.data;
};

// Get current actuator states
export const getActuators = async (): Promise<Actuator[]> => {
  const response = await api.get<Actuator[]>("/actuators");
  return response.data;
};

// Get sensor readings
export const getSensorReadings = async (
  deviceId: number | null = null,
  limit: number = 100
): Promise<SensorReading[]> => {

  const response = await api.get<SensorReading[]>(
    "/sensor-readings",
    {
      params: {
        device_id: deviceId,
        limit: limit,
      },
    }
  );

  return response.data;
};

// Get actuator history
export const getActuatorHistory = async (
  deviceId: number | null = null,
  limit: number = 100
): Promise<ActuatorHistory[]> => {

  const response = await api.get<ActuatorHistory[]>(
    "/actuator-history",
    {
      params: {
        device_id: deviceId,
        limit: limit,
      },
    }
  );

  return response.data;
};

// Get command history
export const getCommands = async (): Promise<Command[]> => {
  const response = await api.get<Command[]>("/commands");
  return response.data;
};

// Send a command to an actuator
export const sendCommand = async (
  deviceId: number,
  valueCommand: string,
  userId: number | null = null
): Promise<Command> => {

  const command: CommandCreate = {
    device_id: deviceId,
    user_id: userId,
    value_command: valueCommand,
  };

  const response = await api.post<Command>(
    "/commands",
    command
  );

  return response.data;
};

export default api;
