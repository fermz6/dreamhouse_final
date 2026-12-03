import OvenSignalChart from "./OvenSignalChart";
import { useEffect, useState } from "react";
import { CookingPot } from "lucide-react";

import {
  getSensorReadings,
  getActuatorHistory,
} from "../services/api";

interface OvenHistoryProps {
  refreshKey: number;
}

interface OvenEvent {
  id: string;
  deviceId: number;
  device: string;
  state: string;
  timestamp: string;
}

const ovenSensors = [
  { id: 5, name: "Oven button" },
  { id: 22, name: "NE555 output" },
  { id: 23, name: "AND gate output" },
];

const ovenActuators = [
  { id: 6, name: "Oven LED" },
  { id: 27, name: "Countdown display" },
];

function OvenHistory({
  refreshKey,
}: OvenHistoryProps) {

  const [events, setEvents] =
    useState<OvenEvent[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {

    let active = true;

    async function loadOvenHistory() {

      setLoading(true);
      setError("");

      try {

        // Retrieve sensor events
        const sensorResults = await Promise.all(
          ovenSensors.map(async (sensor) => {

            const readings = await getSensorReadings(
              sensor.id,
              100
            );

            return readings.map((reading): OvenEvent => {

              const value = Number(
                reading.reading_value
              );

              let state = String(
                reading.reading_value
              );

              if (value === 0 || value === 1) {

                if (sensor.id === 5) {

                  state = value === 1
                    ? "PRESSED"
                    : "RELEASED";

                } else {

                  state = value === 1
                    ? "HIGH"
                    : "LOW";

                }
              }

              return {
                id: `sensor-${reading.reading_id}`,
                deviceId: sensor.id,
                device: sensor.name,
                state: state,
                timestamp: reading.time_reading,
              };

            });

          })
        );

        // Retrieve actuator state changes
        const actuatorResults = await Promise.all(
          ovenActuators.map(async (actuator) => {

            const history = await getActuatorHistory(
              actuator.id,
              100
            );

            return history.map((item): OvenEvent => ({
              id: `actuator-${item.history_id}`,
              deviceId: actuator.id,
              device: actuator.name,
              state: item.state_value,
              timestamp: item.time_changed,
            }));

          })
        );

        // Merge and sort all oven events
        const combinedEvents = [
          ...sensorResults.flat(),
          ...actuatorResults.flat(),
        ].sort(
          (a, b) =>
            new Date(b.timestamp).getTime() -
            new Date(a.timestamp).getTime()
        );

        if (!active) return;

        setEvents(combinedEvents);

      } catch (err) {

        if (!active) return;

        console.error(err);

        setError("Could not load oven history.");

      } finally {

        if (active) {
          setLoading(false);
        }

      }
    }

    loadOvenHistory();

    return () => {
      active = false;
    };

  }, [refreshKey]);

  // Count recorded oven LED activations
  const activations = events.filter(
    (event) =>
      event.deviceId === 6 &&
      event.state.toUpperCase() === "ON"
  ).length;

  const getEventClass = (state: string): string => {

    switch (state.toUpperCase()) {

      case "ON":
      case "HIGH":
      case "PRESSED":
        return "text-bg-success";

      case "OFF":
      case "LOW":
      case "RELEASED":
        return "text-bg-secondary";

      case "ERROR":
        return "text-bg-danger";

      default:
        return "text-bg-light";
    }

  };

  return (

    <div className="card room-card shadow-sm mb-4">

      <div className="card-body p-4">

        <h4 className="room-title">

          <CookingPot
            size={24}
            className="me-2"
          />

          Oven History

        </h4>

        <p className="text-secondary small mt-3">
          Oven activations, timer signals and
          logic gate events.
        </p>

        {loading && (
          <div className="alert alert-info">
            Loading oven history...
          </div>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {!loading && !error && (

          <>

            <div className="row g-3 mb-4">

              <div className="col-12 col-sm-6">

                <div className="history-stat">

                  <small className="text-secondary">
                    Recorded oven activations
                  </small>

                  <h4 className="text-barbie mb-0">
                    {activations}
                  </h4>

                </div>

              </div>

              <div className="col-12 col-sm-6">

                <div className="history-stat">

                  <small className="text-secondary">
                    Configured timer
                  </small>

                  <h4 className="text-barbie mb-0">
                    10 s
                  </h4>

                </div>

              </div>

            </div>

            <OvenSignalChart events={events} />
            
            {events.length === 0 ? (

              <p className="text-secondary">
                No oven events recorded yet.
              </p>

            ) : (

              <div className="table-responsive history-table">

                <table className="table table-hover align-middle">

                  <thead>

                    <tr>
                      <th>Component</th>
                      <th>State</th>
                      <th>Date and time</th>
                    </tr>

                  </thead>

                  <tbody>

                    {events.map((event) => (

                      <tr key={event.id}>

                        <td>{event.device}</td>

                        <td>

                          <span
                            className={`badge ${
                              getEventClass(event.state)
                            }`}
                          >
                            {event.state}
                          </span>

                        </td>

                        <td>
                          {new Date(
                            event.timestamp
                          ).toLocaleString()}
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </>

        )}

      </div>

    </div>

  );
}

export default OvenHistory;
