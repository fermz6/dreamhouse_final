import ConnectionStatus from "../components/ConnectionStatus";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
  BedDouble,
  CookingPot,
  Flower2,
  Car,
  DoorOpen,
  ArrowUpDown,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import type {
  SensorReading,
  Actuator,
} from "../types";

import {
  getSensorReadings,
  getActuators,
} from "../services/api";

import SensorCard from "../components/SensorCard";
import ActuatorCard from "../components/ActuatorCard";

// Sensor configuration
interface SensorDefinition {
  id: number;
  type?: string;
}

// Room component properties
interface RoomCardProps {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}

// Latest readings indexed by device ID
type ReadingsMap = Record<number, SensorReading | null>;

// Sensor IDs and measurement types
const sensorDefinitions: SensorDefinition[] = [
  { id: 10, type: "Temperature" },
  { id: 1, type: "Light" },
  { id: 14, type: "Rain" },
  { id: 12, type: "Distance" },
  { id: 21 },
  { id: 5 },
  { id: 22 },
  { id: 23 },
  { id: 16 },
  { id: 19 },
  { id: 24 },
  { id: 25 },
];

// Reusable room container
function RoomCard({
  title,
  icon: Icon,
  children,
}: RoomCardProps) {

  return (
    <div className="col-12 col-md-6 col-xl-4">
      <div className="card room-card shadow-sm h-100">

        <div className="card-body">

          <h4 className="room-title">
            <Icon size={25} className="me-2" />
            {title}
          </h4>

          {children}

        </div>
      </div>
    </div>
  );
}

function Live() {

  const [readings, setReadings] =
    useState<ReadingsMap>({});

  const [actuators, setActuators] =
    useState<Actuator[]>([]);

  const [loading, setLoading] =
    useState<boolean>(true);

  const [error, setError] =
    useState<string>("");

  const [lastUpdate, setLastUpdate] =
    useState<Date | null>(null);

  useEffect(() => {

    let active = true;
    let timer: number | undefined;

    async function loadLiveData(): Promise<void> {

      try {

        const [sensorResults, actuatorData] =
          await Promise.all([

            Promise.all(
              sensorDefinitions.map(
                async (sensor): Promise<
                  [number, SensorReading | null]
                > => {

                  const data = await getSensorReadings(
                    sensor.id,
                    100
                  );

                  const latest = data.find(
                    (reading) =>
                      reading.device_id === sensor.id &&
                      (
                        !sensor.type ||
                        reading.measurement_type ===
                        sensor.type
                      )
                  );

                  return [
                    sensor.id,
                    latest ?? null,
                  ];
                }
              )
            ),

            getActuators(),
          ]);

        if (!active) return;

        setReadings(
          Object.fromEntries(sensorResults)
        );

        setActuators(actuatorData);
        setLastUpdate(new Date());
        setError("");

      } catch (err) {

        if (!active) return;

        console.error(err);

        setError(
          "Could not refresh dashboard data"
        );

      } finally {

        if (active) {
          setLoading(false);

          timer = window.setTimeout(
            loadLiveData,
            3000
          );
        }
      }
    }

    loadLiveData();

    return () => {
      active = false;
      window.clearTimeout(timer);
    };

  }, []);

  // Find the latest sensor reading
  const getReading = (
    deviceId: number
  ): SensorReading | null | undefined => {

    return readings[deviceId];
  };

  // Find the current actuator state
  const getActuator = (
    deviceId: number
  ): Actuator | undefined => {

    return actuators.find(
      (actuator) =>
        actuator.device_id === deviceId
    );
  };

  return (
    <section>

      <div className="d-flex justify-content-between
                      align-items-center flex-wrap mb-3">

        <h3 className="text-barbie mb-0">
          Live Monitoring
        </h3>

        {!loading && !error && (
          <ConnectionStatus
            connected={!loading && !error}
            loading={loading}
          />
        )}

      </div>

      {lastUpdate && (
        <p className="text-secondary small">
          Last refresh: {lastUpdate.toLocaleTimeString()}
        </p>
      )}

      {loading && (
        <div className="alert alert-info">
          Loading Dreamhouse data...
        </div>
      )}

      {error && (
        <div className="alert alert-warning">
          {error}. Displayed values may be outdated.
        </div>
      )}

      <div className="row g-4">

        {/* BEDROOM */}

        <RoomCard title="Bedroom" icon={BedDouble}>

          <ActuatorCard
            label="Mirror LED"
            actuator={getActuator(9)}
          />

          <SensorCard
            label="Touch sensor"
            reading={getReading(21)}
          />

        </RoomCard>

        {/* KITCHEN */}

        <RoomCard title="Kitchen" icon={CookingPot}>

          <SensorCard
            label="Temperature"
            reading={getReading(10)}
          />

          <ActuatorCard
            label="Temperature LED"
            actuator={getActuator(11)}
          />

          <ActuatorCard
            label="Temperature OLED"
            actuator={getActuator(26)}
          />

          <SensorCard
            label="Oven button"
            reading={getReading(5)}
          />

          <SensorCard
            label="NE555 output"
            reading={getReading(22)}
          />

          <SensorCard
            label="AND gate output"
            reading={getReading(23)}
          />

          <ActuatorCard
            label="Oven LED"
            actuator={getActuator(6)}
          />

          <ActuatorCard
            label="Oven countdown display"
            actuator={getActuator(27)}
          />

        </RoomCard>

        {/* GARDEN */}

        <RoomCard title="Garden" icon={Flower2}>

          <SensorCard
            label="Light level"
            reading={getReading(1)}
          />

          <SensorCard
            label="Rain level"
            reading={getReading(14)}
          />

          <ActuatorCard
            label="Pool LED"
            actuator={getActuator(2)}
          />

          <ActuatorCard
            label="Pool cover"
            actuator={getActuator(15)}
          />

        </RoomCard>

        {/* GARAGE */}

        <RoomCard title="Garage" icon={Car}>

          <SensorCard
            label="Distance"
            reading={getReading(12)}
          />

          <ActuatorCard
            label="Garage DC motor"
            actuator={getActuator(13)}
          />

        </RoomCard>

        {/* ENTRANCE */}

        <RoomCard title="Entrance" icon={DoorOpen}>

          <SensorCard
            label="RFID access"
            reading={getReading(16)}
          />

          <SensorCard
            label="Doorbell button"
            reading={getReading(19)}
          />

          <ActuatorCard
            label="Welcome OLED"
            actuator={getActuator(18)}
          />

          <ActuatorCard
            label="Entrance buzzer"
            actuator={getActuator(20)}
          />

        </RoomCard>

        {/* ELEVATOR */}

        <RoomCard title="Elevator" icon={ArrowUpDown}>

          <ActuatorCard
            label="Elevator DC motor"
            actuator={getActuator(17)}
          />

          <SensorCard
            label="Up button"
            reading={getReading(24)}
          />

          <SensorCard
            label="Down button"
            reading={getReading(25)}
          />

        </RoomCard>

      </div>
    </section>
  );
}

export default Live;
