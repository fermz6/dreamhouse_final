
// Dreamhouse rooms
export interface Room {
    room_id: number;
    room_name: string;
  }
  
  // Registered devices
  export interface Device {
    device_id: number;
    room_id: number;
    device_name: string;
    device_type: string;
  }
  
  // Sensors
  export interface Sensor {
    device_id: number;
  }
  
  // Actuators and their current states
  export interface Actuator {
    device_id: number;
    current_state: string | null;
    updated: string | null;
  }
  
  // Sensor measurements
  export interface SensorReading {
    reading_id: number;
    device_id: number;
    measurement_type: string;
    reading_value: number;
    unit: string;
    time_reading: string;
  }
  
  // Actuator state history
  export interface ActuatorHistory {
    history_id: number;
    device_id: number;
    state_value: string;
    time_changed: string;
  }
  
  // Registered users
  export interface User {
    user_id: number;
    username: string;
  }
  
  // RFID cards
  export interface RFIDCard {
    card_id: number;
    user_id: number;
    rfid_uid: string;
    is_active: boolean;
  }
  
  // Registered commands
  export interface Command {
    command_id: number;
    user_id: number | null;
    device_id: number;
    value_command: string;
    command_source: string;
    command_status: string;
    time_command: string;
  }
  
  // Request for a new command
  export interface CommandCreate {
    device_id: number;
    user_id: number | null;
    value_command: string;
  }
  
  // Available dashboard pages
  export type Page = "live" | "history" | "control";
  