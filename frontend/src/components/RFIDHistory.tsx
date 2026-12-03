
import { useEffect, useState } from "react";

import {
  ScanLine,
  ShieldCheck,
  ShieldX,
} from "lucide-react";

import { getSensorReadings } from "../services/api";

import type { SensorReading } from "../types";

interface RFIDHistoryProps {
  refreshKey: number;
}

function RFIDHistory({
  refreshKey,
}: RFIDHistoryProps) {

  const [readings, setReadings] =
    useState<SensorReading[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {

    let active = true;

    async function loadRFIDHistory() {

      setLoading(true);
      setError("");

      try {

        const data = await getSensorReadings(
          16,
          100
        );

        const accessEvents = data
          .filter(
            (reading) =>
              reading.measurement_type === "Access" &&
              (
                Number(reading.reading_value) === 0 ||
                Number(reading.reading_value) === 1
              )
          )
          .sort(
            (a, b) =>
              new Date(b.time_reading).getTime() -
              new Date(a.time_reading).getTime()
          );

        if (!active) return;

        setReadings(accessEvents);

      } catch (err) {

        if (!active) return;

        console.error(err);

        setError("Could not load RFID access history.");

      } finally {

        if (active) {
          setLoading(false);
        }

      }

    }

    loadRFIDHistory();

    return () => {
      active = false;
    };

  }, [refreshKey]);

  const authorized = readings.filter(
    (reading) =>
      Number(reading.reading_value) === 1
  ).length;

  const denied = readings.filter(
    (reading) =>
      Number(reading.reading_value) === 0
  ).length;

  return (

    <div className="card room-card shadow-sm mb-4">

      <div className="card-body p-4">

        <h4 className="room-title">

          <ScanLine
            size={24}
            className="me-2"
          />

          RFID Access History

        </h4>

        <p className="text-secondary small mt-3">
          Authorized and denied RFID access attempts.
        </p>

        {loading && (
          <div className="alert alert-info">
            Loading RFID history...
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

                <div className="history-stat access-authorized">

                  <ShieldCheck
                    size={30}
                    className="text-success mb-2"
                  />

                  <div className="text-secondary">
                    Authorized
                  </div>

                  <h3 className="text-success mb-0">
                    {authorized}
                  </h3>

                </div>

              </div>

              <div className="col-12 col-sm-6">

                <div className="history-stat access-denied">

                  <ShieldX
                    size={30}
                    className="text-danger mb-2"
                  />

                  <div className="text-secondary">
                    Denied
                  </div>

                  <h3 className="text-danger mb-0">
                    {denied}
                  </h3>

                </div>

              </div>

            </div>

            {readings.length === 0 ? (

              <p className="text-secondary">
                No RFID access events recorded yet.
              </p>

            ) : (

              <div className="table-responsive history-table">

                <table className="table table-hover align-middle">

                  <thead>

                    <tr>
                      <th>Event ID</th>
                      <th>Location</th>
                      <th>Access result</th>
                      <th>Date and time</th>
                    </tr>

                  </thead>

                  <tbody>

                    {readings.map((reading) => {

                      const isAuthorized =
                        Number(reading.reading_value) === 1;

                      return (

                        <tr key={reading.reading_id}>

                          <td>{reading.reading_id}</td>

                          <td>Entrance</td>

                          <td>

                            <span
                              className={`badge ${
                                isAuthorized
                                  ? "text-bg-success"
                                  : "text-bg-danger"
                              }`}
                            >
                              {isAuthorized
                                ? "AUTHORIZED"
                                : "DENIED"}
                            </span>

                          </td>

                          <td>
                            {new Date(
                              reading.time_reading
                            ).toLocaleString()}
                          </td>

                        </tr>

                      );

                    })}

                  </tbody>

                </table>

              </div>

            )}

            <p className="text-secondary small mt-3 mb-0">
              Statistics are based on the retrieved
              access records.
            </p>

          </>

        )}

      </div>

    </div>

  );
}

export default RFIDHistory;
