import ConnectionStatus from "../components/ConnectionStatus";
import { useEffect, useRef, useState } from "react";

import {
  SlidersHorizontal,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

import ControlCard from "../components/ControlCard";

import {
  controlDevices,
} from "../config/controlDevices";

import {
  getActuators,
  getCommands,
  sendCommand,
} from "../services/api";

import type {
  Actuator,
  Command,
} from "../types";

// Enable additional devices only after validation
const enabledDeviceIds = [9];

function Control() {

  const [actuators, setActuators] =
    useState<Actuator[]>([]);

  const [commands, setCommands] =
    useState<Command[]>([]);

  const [busyDevices, setBusyDevices] =
    useState<number[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [feedback, setFeedback] =
    useState("");

  const [connected, setConnected] =
    useState(false);

  const [lastUpdate, setLastUpdate] =
    useState<Date | null>(null);

  const requestVersion = useRef(0);

  async function loadData(): Promise<void> {

    const version = ++requestVersion.current;

    try {

      const [actuatorData, commandData] =
        await Promise.all([
          getActuators(),
          getCommands(),
        ]);

      if (version !== requestVersion.current) {
        return;
      }

      setActuators(actuatorData);
      setCommands(commandData);
      setConnected(true);
      setLastUpdate(new Date());
      setError("");

    } catch (err) {

      if (version !== requestVersion.current) {
        return;
      }

      console.error(err);

      setConnected(false);
      setError(
        "Could not retrieve control data."
      );

    } finally {

      if (version === requestVersion.current) {
        setLoading(false);
      }

    }
  }

  useEffect(() => {

    void loadData();

    const timer = window.setInterval(() => {
      void loadData();
    }, 3000);

    return () => {
      window.clearInterval(timer);
      requestVersion.current++;
    };

  }, []);

  function getActuator(
    deviceId: number
  ): Actuator | undefined {

    return actuators.find(
      (actuator) =>
        actuator.device_id === deviceId
    );

  }

  function getLatestCommand(
    deviceId: number
  ): Command | undefined {

    return commands
      .filter(
        (command) =>
          command.device_id === deviceId
      )
      .sort(
        (a, b) =>
          b.command_id - a.command_id
      )[0];

  }

  async function handleCommand(
    deviceId: number,
    value: string
  ): Promise<void> {

    if (
      !connected ||
      !enabledDeviceIds.includes(deviceId) ||
      busyDevices.includes(deviceId)
    ) {
      return;
    }

    const device = controlDevices.find(
      (item) => item.id === deviceId
    );

    if (!device?.commands.includes(value)) {
      return;
    }

    const latestCommand =
      getLatestCommand(deviceId);

    if (
      latestCommand?.command_status === "PENDING" &&
      value !== "STOP"
    ) {
      return;
    }

    setBusyDevices((previous) => [
      ...previous,
      deviceId,
    ]);

    setFeedback("");

    try {

      const result = await sendCommand(
        deviceId,
        value
      );

      setCommands((previous) => [
        result,
        ...previous.filter(
          (command) =>
            command.command_id !== result.command_id
        ),
      ]);

      setFeedback(
        `Command #${result.command_id} registered: ${device.name} — ${value}.`
      );

      await loadData();

    } catch (err) {

      console.error(err);

      setFeedback(
        "Could not confirm command submission. Check command history before retrying."
      );

      await loadData();

    } finally {

      setBusyDevices((previous) =>
        previous.filter(
          (id) => id !== deviceId
        )
      );

    }
  }

  return (

    <section>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">

        <div>

          <h3 className="text-barbie mb-1">
            <SlidersHorizontal
              size={26}
              className="me-2"
            />
            Dreamhouse Control
          </h3>

          <p className="text-secondary mb-0">
            Send commands to your smart home devices.
          </p>

        </div>

        <button
          type="button"
          className="btn btn-barbie"
          onClick={() => {
            void loadData();
          }}
        >

          <RefreshCw
            size={16}
            className="me-2"
          />

          Refresh

        </button>

      </div>

      <div className="d-flex flex-wrap align-items-center gap-3 mb-4">

        <ConnectionStatus
          connected={!loading && !error}
          loading={loading}
        />

        <small className="text-secondary">

          Last refresh:{" "}

          {lastUpdate
            ? lastUpdate.toLocaleTimeString()
            : "—"}

        </small>

      </div>

      {loading && (
        <div className="alert alert-light">
          Loading control data...
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {feedback && (
        <div
          className="alert alert-light border"
          role="status"
        >
          {feedback}
        </div>
      )}

      <div className="alert alert-warning small">

        Simulation mode: only the Mirror LED
        is enabled. Other controls require
        hardware integration and validation.

      </div>

      <div className="row g-4 justify-content-center">

        {controlDevices.map((device) => (

          <ControlCard
            key={device.id}
            device={device}
            actuator={getActuator(device.id)}
            command={getLatestCommand(device.id)}
            busy={busyDevices.includes(device.id)}
            disabled={
              !connected ||
              !enabledDeviceIds.includes(device.id)
            }
            onCommand={handleCommand}
          />

        ))}

      </div>

    </section>

  );
}

export default Control;
