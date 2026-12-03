
import {
    Lightbulb,
    Umbrella,
    Car,
    ArrowUpDown,
  } from "lucide-react";
  
  import type { LucideIcon } from "lucide-react";
  
  export interface ControlDevice {
    id: number;
    room: string;
    name: string;
    icon: LucideIcon;
    commands: string[];
    description: string;
  }
  
  export const controlDevices: ControlDevice[] = [
    {
      id: 9,
      room: "Bedroom",
      name: "Mirror LED",
      icon: Lightbulb,
      commands: ["ON", "OFF"],
      description: "Control the bedroom mirror light.",
    },
    {
      id: 2,
      room: "Garden",
      name: "Pool LED",
      icon: Lightbulb,
      commands: ["ON", "OFF"],
      description: "Control the pool lighting.",
    },
    {
      id: 15,
      room: "Garden",
      name: "Pool Cover",
      icon: Umbrella,
      commands: ["OPEN", "CLOSE"],
      description: "Request a pool cover movement.",
    },
    {
      id: 13,
      room: "Garage",
      name: "Garage Door",
      icon: Car,
      commands: ["OPEN", "CLOSE", "STOP"],
      description: "Request a garage door movement.",
    },
    {
      id: 17,
      room: "Elevator",
      name: "Elevator",
      icon: ArrowUpDown,
      commands: ["UP", "DOWN", "STOP"],
      description: "Request an elevator movement.",
    },
  ];
  