
import { formatDateTimeMs } from "../utils/dateFormat";

import { useState } from "react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
} from "recharts";

import {
  stateToNumber,
  detectOvenCycles,
  calculateTimingError,
  EXPECTED_DURATION,
} from "../utils/ovenAnalysis";

import type {
  SignalEvent,
} from "../utils/ovenAnalysis";

interface OvenSignalChartProps {
  events: SignalEvent[];
}

const signals = [
  {
    id: 5,
    name: "Push Button",
    color: "#2563eb",
  },
  {
    id: 23,
    name: "AND Gate",
    color: "#9333ea",
  },
  {
    id: 22,
    name: "NE555 Output",
    color: "#e0218a",
  },
  {
    id: 6,
    name: "Oven LED",
    color: "#059669",
  },
];

function OvenSignalChart({
  events,
}: OvenSignalChartProps) {

  // User preferences
  const [selectedCycleId, setSelectedCycleId] =
    useState<string>("latest");

  const [windowSeconds, setWindowSeconds] =
    useState<number>(30);

  // Detect recorded oven cycles
  const cycles = detectOvenCycles(events);

  const selectedCycle =
    selectedCycleId === "latest"
      ? cycles[0]
      : cycles.find(
        (cycle) => cycle.id === selectedCycleId
      ) ?? cycles[0];

  // Prepare digital signal events
  const validEvents = events
    .filter((event) =>
      signals.some(
        (signal) => signal.id === event.deviceId
      )
    )
    .map((event) => ({
      deviceId: event.deviceId,

      timestamp: new Date(
        event.timestamp
      ).getTime(),

      value: stateToNumber(event.state),
    }))
    .filter(
      (event) =>
        Number.isFinite(event.timestamp) &&
        event.value !== null
    )
    .sort(
      (a, b) => a.timestamp - b.timestamp
    );

  if (validEvents.length === 0) {
    return (
      <div className="alert alert-light">
        No digital signal data available.
      </div>
    );
  }

  const latestEventTime =
    validEvents[validEvents.length - 1].timestamp;

  // Determine the selected cycle duration
  const cycleEnd =
    selectedCycle?.endTime ?? latestEventTime;

  const cycleLength = selectedCycle
    ? Math.max(
      (cycleEnd - selectedCycle.startTime) / 1000,
      0
    )
    : 0;

  // Expand the window if a cycle is too long
  const duration = Math.max(
    windowSeconds,
    cycleLength + 4
  );

  // Center the selected cycle in the chart
  const startTime = selectedCycle
    ? selectedCycle.startTime -
    ((duration - cycleLength) / 2) * 1000
    : latestEventTime - duration * 1000;

  const endTime =
    startTime + duration * 1000;

  // Pulse statistics
  const recordedDuration =
    selectedCycle?.duration ?? null;

  const timingError =
    recordedDuration !== null
      ? calculateTimingError(recordedDuration)
      : null;

  const timingDeviation =
    recordedDuration !== null
      ? Math.round(
        (recordedDuration - EXPECTED_DURATION) * 1000
      )
      : null;

  const pulseStart = selectedCycle
    ? (selectedCycle.startTime - startTime) / 1000
    : null;

  const pulseEnd =
    selectedCycle &&
      selectedCycle.endTime !== null
      ? (selectedCycle.endTime - startTime) / 1000
      : null;

  return (

    <div className="oven-signals mb-4">

      {/* TIMING ANALYSIS */}

      <h5 className="text-barbie mb-3">
        NE555 Timing Analysis
      </h5>

      {/* Cycle and time window filters */}

      <div className="row g-3 mb-4">

        <div className="col-12 col-md-8">

          <label
            htmlFor="oven-cycle"
            className="form-label"
          >
            Select oven cycle
          </label>

          <select
            id="oven-cycle"
            className="form-select"
            value={
              selectedCycleId === "latest" ||
                !cycles.some(
                  (cycle) =>
                    cycle.id === selectedCycleId
                )
                ? "latest"
                : selectedCycleId
            }
            onChange={(event) =>
              setSelectedCycleId(
                event.target.value
              )
            }
          >

            <option value="latest">
              Latest cycle
            </option>

            {cycles.map((cycle) => (

              <option
                key={cycle.id}
                value={cycle.id}
              >

                {formatDateTimeMs(cycle.startTime)}

                {" — "}

                {cycle.duration !== null
                  ? `${cycle.duration.toFixed(3)} s`
                  : "Incomplete"}

              </option>

            ))}

          </select>

        </div>

        <div className="col-12 col-md-4">

          <label
            htmlFor="oven-window"
            className="form-label"
          >
            Time window
          </label>

          <select
            id="oven-window"
            className="form-select"
            value={windowSeconds}
            onChange={(event) =>
              setWindowSeconds(
                Number(event.target.value)
              )
            }
          >

            <option value={15}>
              15 seconds
            </option>

            <option value={30}>
              30 seconds
            </option>

            <option value={60}>
              60 seconds
            </option>

          </select>

        </div>

      </div>

      {/* Timing statistics */}

      <div className="row row-cols-2 row-cols-md-3 row-cols-xl-5 g-3 mb-4 justify-content-center">

        <div className="col-6 col-lg-3">

          <div className="history-stat h-100">

            <small className="text-secondary">
              Expected pulse
            </small>

            <h4 className="text-barbie mb-0">
              {EXPECTED_DURATION.toFixed(3)} s
            </h4>

          </div>

        </div>

        <div className="col">

          <div className="history-stat h-100">

            <small className="text-secondary">
              Recorded pulse
            </small>

            <h4 className="text-barbie mb-0">

              {recordedDuration !== null
                ? `${recordedDuration.toFixed(3)} s`
                : "—"}

            </h4>

          </div>

        </div>

        <div className="col-6 col-lg-3">

          <div className="history-stat h-100">

            <small className="text-secondary">
              Timing error
            </small>

            <h4
              className={`mb-0 ${timingError === null
                ? "text-secondary"
                : timingError === 0
                  ? "text-success"
                  : "text-barbie"
                }`}
            >

              {timingError !== null
                ? `${timingError.toFixed(2)}%`
                : "—"}

            </h4>

          </div>

        </div>

        <div className="col">

          <div className="history-stat h-100">

            <small className="text-secondary">
              Time deviation
            </small>

            <h4 className="text-barbie mb-0">

              {timingDeviation !== null
                ? `${timingDeviation > 0 ? "+" : ""}${timingDeviation} ms`
                : "—"}

            </h4>

          </div>

        </div>

        <div className="col-6 col-lg-3">

          <div className="history-stat h-100">

            <small className="text-secondary">
              Cycle status
            </small>

            <div className="mt-2">

              <span
                className={`badge ${selectedCycle?.status === "COMPLETED"
                  ? "text-bg-success"
                  : selectedCycle
                    ? "text-bg-warning"
                    : "text-bg-secondary"
                  }`}
              >

                {selectedCycle?.status ?? "NO CYCLE"}

              </span>

            </div>

          </div>

        </div>

      </div>

      {selectedCycle && (

        <div className="cycle-information mb-4">

          <div>
            <strong>Cycle start: </strong>

            {formatDateTimeMs(selectedCycle.startTime)}
          </div>

          <div>
            <strong>Cycle end: </strong>

            {selectedCycle.endTime !== null
              ? formatDateTimeMs(selectedCycle.endTime)
              : "Not recorded"}
          </div>

        </div>

      )}

      {/* DIGITAL SIGNAL TIMELINE */}

      <h5 className="text-barbie mb-2">
        Digital Signal Timeline
      </h5>

      <p className="text-secondary small">

        {selectedCycle
          ? "Digital states around the selected oven cycle."
          : "Latest recorded digital states."}

        {" "}

        Display window: {duration.toFixed(1)} s.

      </p>

      {signals.map((signal) => {

        const signalEvents = validEvents.filter(
          (event) =>
            event.deviceId === signal.id
        );

        // Last known state before the window
        const previousEvent = signalEvents
          .filter(
            (event) =>
              event.timestamp < startTime
          )
          .at(-1);

        // Events inside the selected window
        const data = signalEvents
          .filter(
            (event) =>
              event.timestamp >= startTime &&
              event.timestamp <= endTime
          )
          .map((event) => ({
            time:
              (event.timestamp - startTime) / 1000,

            value: event.value,
          }));

        // Preserve known initial state
        if (
          previousEvent &&
          (data.length === 0 || data[0].time > 0)
        ) {

          data.unshift({
            time: 0,
            value: previousEvent.value,
          });

        }

        // Do not extend beyond recorded activity
        const knownEnd = Math.min(
          endTime,
          latestEventTime
        );

        const knownEndSeconds =
          (knownEnd - startTime) / 1000;

        if (data.length > 0) {

          const lastPoint =
            data[data.length - 1];

          if (lastPoint.time < knownEndSeconds) {

            data.push({
              time: knownEndSeconds,
              value: lastPoint.value,
            });

          }

        }

        return (

          <div
            key={signal.id}
            className="signal-panel mb-3"
          >

            <h6
              className="fw-semibold"
              style={{ color: signal.color }}
            >

              {signal.name}

              {signal.id === 22 &&
                recordedDuration !== null && (

                  <span className="ms-2 small">
                    ({recordedDuration.toFixed(3)} s)
                  </span>

                )}

            </h6>

            {data.length === 0 ? (

              <p className="small text-secondary">
                No signal events recorded.
              </p>

            ) : (

              <div
                style={{
                  width: "100%",
                  height: 160,
                }}
              >

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >

                  <LineChart
                    data={data}
                    margin={{
                      top: 10,
                      right: 20,
                      left: 5,
                      bottom: 5,
                    }}
                  >

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#eadde5"
                    />

                    <XAxis
                      dataKey="time"
                      type="number"
                      domain={[0, duration]}
                      allowDataOverflow={true}
                      tickCount={7}
                      tickFormatter={(value) =>
                        `${Number(
                          Number(value).toFixed(1)
                        )} s`
                      }
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis
                      domain={[-0.2, 1.2]}
                      ticks={[0, 1]}
                      width={65}
                      tick={{ fontSize: 11 }}
                      tickFormatter={(value) =>
                        value === 1
                          ? "HIGH"
                          : "LOW"
                      }
                    />

                    <Tooltip
                      labelFormatter={(time) =>
                        `${Number(time).toFixed(3)} s`
                      }
                      formatter={(value) =>
                        Number(value) === 1
                          ? "HIGH (1)"
                          : "LOW (0)"
                      }
                    />

                    {/* Highlight NE555 pulse */}

                    {signal.id === 22 &&
                      pulseStart !== null &&
                      pulseEnd !== null && (

                        <ReferenceArea
                          x1={pulseStart}
                          x2={pulseEnd}
                          fill="#e0218a"
                          fillOpacity={0.1}
                          strokeOpacity={0}
                        />

                      )}

                    <Line
                      type="stepAfter"
                      dataKey="value"
                      name={signal.name}
                      stroke={signal.color}
                      strokeWidth={3}
                      dot={{ r: 3 }}
                      isAnimationActive={false}
                    />

                  </LineChart>

                </ResponsiveContainer>

              </div>

            )}

          </div>

        );
      })}

      <p className="small text-secondary mb-0">
        Timing analysis based on recorded MQTT
        events, not direct voltage measurements.
      </p>

    </div>

  );
}

export default OvenSignalChart;
