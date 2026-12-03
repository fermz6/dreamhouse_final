import SensorChart from "../components/SensorChart";
import OvenHistory from "../components/OvenHistory";
import RFIDHistory from "../components/RFIDHistory";
import ConnectionStatus from "../components/ConnectionStatus";

import { useEffect, useState } from "react";

import {
  ChartNoAxesCombined,
  History as HistoryIcon,
  RefreshCw,
  ClipboardList,
} from "lucide-react";

import {
  getSensorReadings,
  getActuatorHistory,
  getCommands,
  getDevices,
} from "../services/api";

import type {
  SensorReading,
  ActuatorHistory,
  Command,
  Device,
} from "../types";

// Available sensors for historical charts
interface SensorOption {
  id: number;
  label: string;
  measurement: string;
  unit: string;
}

const sensorOptions: SensorOption[] = [
  {
    id: 10,
    label: "Kitchen - Temperature",
    measurement: "Temperature",
    unit: "°C",
  },
  {
    id: 1,
    label: "Garden - Light level",
    measurement: "Light",
    unit: "raw",
  },
  {
    id: 14,
    label: "Garden - Rain level",
    measurement: "Rain",
    unit: "raw",
  },
  {
    id: 12,
    label: "Garage - Distance",
    measurement: "Distance",
    unit: "mm",
  },
];

function History() {

  // Filters
  const [selectedSensor, setSelectedSensor] =
    useState<number>(10);

  const [recordLimit, setRecordLimit] =
    useState<number>(100);

  // Historical data
  const [readings, setReadings] =
    useState<SensorReading[]>([]);

  const [actuatorHistory, setActuatorHistory] =
    useState<ActuatorHistory[]>([]);

  const [commands, setCommands] =
    useState<Command[]>([]);

  const [devices, setDevices] =
    useState<Device[]>([]);

  // Interface state
  const [loading, setLoading] =
    useState<boolean>(true);

  const [error, setError] =
    useState<string>("");

  const [refreshKey, setRefreshKey] =
    useState<number>(0);

  const [lastUpdate, setLastUpdate] =
    useState<Date | null>(null);

  const sensor = sensorOptions.find(
    (option) => option.id === selectedSensor
  ) ?? sensorOptions[0];

  // Load historical data
  useEffect(() => {

    let active = true;

    async function loadHistory(): Promise<void> {

      setLoading(true);
      setError("");

      try {

        const [
          sensorData,
          actuatorData,
          commandData,
          deviceData,
        ] = await Promise.all([

          getSensorReadings(
            selectedSensor,
            recordLimit
          ),

          getActuatorHistory(null, 100),

          getCommands(),

          getDevices(),

        ]);

        if (!active) return;

        // Keep only the selected measurement type
        const filteredReadings = sensorData.filter(
          (reading) =>
            reading.device_id === selectedSensor &&
            reading.measurement_type ===
            sensor.measurement
        );

        setReadings(filteredReadings);

        setActuatorHistory(
          [...actuatorData].sort(
            (a, b) =>
              new Date(b.time_changed).getTime() -
              new Date(a.time_changed).getTime()
          )
        );

        setCommands(
          [...commandData].sort(
            (a, b) =>
              new Date(b.time_command).getTime() -
              new Date(a.time_command).getTime()
          )
        );

        setDevices(deviceData);
        setLastUpdate(new Date());

      } catch (err) {

        if (!active) return;

        console.error(err);

        setError(
          "Could not load historical data."
        );

      } finally {

        if (active) {
          setLoading(false);
        }

      }
    }

    loadHistory();

    return () => {
      active = false;
    };

  }, [
    selectedSensor,
    recordLimit,
    refreshKey,
    sensor.measurement,
  ]);

  // Get the device name using its database ID
  const getDeviceName = (
    deviceId: number
  ): string => {

    return devices.find(
      (device) => device.device_id === deviceId
    )?.device_name ?? `Device ${deviceId}`;

  };

  // Format database timestamps
  const formatDate = (date: string): string => {

    return new Date(date).toLocaleString();

  };

  // Bootstrap colors for actuator states
  const getStateClass = (
    state: string
  ): string => {

    switch (state.toUpperCase()) {

      case "ON":
      case "OPEN":
      case "UP":
      case "DOWN":
        return "text-bg-success";

      case "OFF":
      case "STOP":
      case "CLOSED":
      case "CLOSE":
        return "text-bg-secondary";

      case "ERROR":
        return "text-bg-danger";

      default:
        return "text-bg-light";
    }

  };

  // Bootstrap colors for command statuses
  const getCommandClass = (
    status: string
  ): string => {

    switch (status.toUpperCase()) {

      case "COMPLETED":
        return "text-bg-success";

      case "PENDING":
        return "text-bg-warning";

      case "FAILED":
      case "ERROR":
        return "text-bg-danger";

      default:
        return "text-bg-secondary";
    }

  };

  return (
    <section>

      {/* Page header */}

      <div className="d-flex justify-content-between
                      align-items-center flex-wrap
                      gap-3 mb-3">

        <h3 className="text-barbie mb-0">
          Sensor and Actuator History
        </h3>

        <div className="d-flex flex-wrap align-items-center gap-3 mb-4">

          <ConnectionStatus
            connected={!loading && !error}
            loading={loading}
          />

        </div>
        
        <button
          type="button"
          className="btn btn-barbie"
          disabled={loading}
          onClick={() =>
            setRefreshKey((previous) => previous + 1)
          }
        >

          <RefreshCw size={17} className="me-2" />

          Refresh

        </button>

      </div>

      {lastUpdate && (
        <p className="small text-secondary">
          Last refresh: {lastUpdate.toLocaleString()}
        </p>
      )}

      {loading && (
        <div className="alert alert-info">
          Loading historical data...
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* SENSOR HISTORY */}

      <div className="card room-card shadow-sm mb-4">

        <div className="card-body p-4">

          <h4 className="room-title">

            <ChartNoAxesCombined
              size={24}
              className="me-2"
            />

            Sensor History

          </h4>

          {/* Sensor filters */}

          <div className="row g-3 my-3">

            <div className="col-12 col-md-8">

              <label
                htmlFor="history-sensor"
                className="form-label"
              >
                Select sensor
              </label>

              <select
                id="history-sensor"
                className="form-select"
                value={selectedSensor}
                onChange={(event) =>
                  setSelectedSensor(
                    Number(event.target.value)
                  )
                }
              >

                {sensorOptions.map((option) => (

                  <option
                    key={option.id}
                    value={option.id}
                  >
                    {option.label}
                  </option>

                ))}

              </select>

            </div>

            <div className="col-12 col-md-4">

              <label
                htmlFor="history-limit"
                className="form-label"
              >
                Number of records
              </label>

              <select
                id="history-limit"
                className="form-select"
                value={recordLimit}
                onChange={(event) =>
                  setRecordLimit(
                    Number(event.target.value)
                  )
                }
              >

                <option value={10}>
                  Last 10 records
                </option>

                <option value={25}>
                  Last 25 records
                </option>

                <option value={50}>
                  Last 50 records
                </option>

                <option value={100}>
                  Last 100 records
                </option>

              </select>

            </div>

          </div>

          {!loading && !error && (

            <SensorChart
              readings={readings}
              title={sensor.measurement}
              unit={sensor.unit}
            />

          )}

        </div>

      </div>

      {/* ACTUATOR HISTORY */}

      <div className="card room-card shadow-sm mb-4">

        <div className="card-body p-4">

          <h4 className="room-title">

            <HistoryIcon
              size={24}
              className="me-2"
            />

            Actuator History

          </h4>

          <p className="text-secondary small mt-3">
            Last 100 reported actuator state changes.
          </p>

          {!loading && !error && (

            actuatorHistory.length === 0 ? (

              <p className="text-secondary">
                No actuator history available.
              </p>

            ) : (

              <div className="table-responsive history-table">

                <table className="table table-hover
                                  align-middle">

                  <thead>

                    <tr>
                      <th>ID</th>
                      <th>Device</th>
                      <th>State</th>
                      <th>Date and time</th>
                    </tr>

                  </thead>

                  <tbody>

                    {actuatorHistory.map((item) => (

                      <tr key={item.history_id}>

                        <td>
                          {item.history_id}
                        </td>

                        <td>
                          {getDeviceName(item.device_id)}
                        </td>

                        <td>

                          <span
                            className={`badge ${getStateClass(item.state_value)
                              }`}
                          >
                            {item.state_value}
                          </span>

                        </td>

                        <td>
                          {formatDate(item.time_changed)}
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )

          )}

        </div>

      </div>

      {/* COMMAND HISTORY */}

      <div className="card room-card shadow-sm mb-4">

        <div className="card-body p-4">

          <h4 className="room-title">

            <ClipboardList
              size={24}
              className="me-2"
            />

            Command History

          </h4>

          <p className="text-secondary small mt-3">
            Recorded commands and their execution status.
          </p>

          {!loading && !error && (

            commands.length === 0 ? (

              <p className="text-secondary">
                No commands available.
              </p>

            ) : (

              <div className="table-responsive history-table">

                <table className="table table-hover
                                  align-middle">

                  <thead>

                    <tr>
                      <th>ID</th>
                      <th>Device</th>
                      <th>Command</th>
                      <th>Source</th>
                      <th>Status</th>
                      <th>Date and time</th>
                    </tr>

                  </thead>

                  <tbody>

                    {commands.map((command) => (

                      <tr key={command.command_id}>

                        <td>
                          {command.command_id}
                        </td>

                        <td>
                          {getDeviceName(command.device_id)}
                        </td>

                        <td>
                          {command.value_command}
                        </td>

                        <td>
                          {command.command_source}
                        </td>

                        <td>

                          <span
                            className={`badge ${getCommandClass(
                              command.command_status
                            )
                              }`}
                          >
                            {command.command_status}
                          </span>

                        </td>

                        <td>
                          {formatDate(command.time_command)}
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )

          )}

        </div>

      </div>

      {/* OVEN HISTORY */}
      <OvenHistory refreshKey={refreshKey} />

      {/* RFID ACCESS HISTORY */}
      <RFIDHistory refreshKey={refreshKey} />

    </section>
  );
}

export default History;