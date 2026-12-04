
import type { ControlDevice } from "../config/controlDevices";
import type { Actuator, Command } from "../types";

interface ControlCardProps {
  device: ControlDevice;
  actuator?: Actuator;
  command?: Command;
  busy: boolean;
  disabled: boolean;
  onCommand: (
    deviceId: number,
    value: string
  ) => Promise<void>;
}

function getStateClass(state: string): string {
  switch (state.toUpperCase()) {
    case "ON":
    case "OPEN":
    case "UP":
    case "DOWN":
      return "text-bg-success";

    case "OFF":
    case "CLOSED":
    case "STOP":
      return "text-bg-secondary";

    case "OPENING":
    case "CLOSING":
      return "text-bg-info";

    case "ERROR":
      return "text-bg-danger";

    default:
      return "text-bg-light";
  }
}

function getCommandClass(status: string): string {
  switch (status.toUpperCase()) {
    case "COMPLETED":
      return "text-bg-success";

    case "PENDING":
      return "text-bg-warning";

    case "FAILED":
    case "ERROR":
    case "REJECTED":
      return "text-bg-danger";
    case "TIMEOUT":
      return "text-bg-warning";

    default:
      return "text-bg-secondary";
  }
}

function ControlCard({
  device,
  actuator,
  command,
  busy,
  disabled,
  onCommand,
}: ControlCardProps) {

  const Icon = device.icon;

  const state =
    actuator?.current_state ?? "UNKNOWN";

  const pending =
    command?.command_status === "PENDING";

  return (
    <div className="col-12 col-md-6 col-xl-4">

      <div className="card control-card shadow-sm h-100">

        <div className="card-body">

          <div className="d-flex align-items-center gap-3 mb-3">

            <div className="control-icon">
              <Icon size={28} />
            </div>

            <div className="flex-grow-1">

              <small className="text-secondary">
                {device.room}
              </small>

              <h5 className="text-barbie mb-0">
                {device.name}
              </h5>

            </div>

            <span
              className={`badge ${getStateClass(state)}`}
            >
              {state}
            </span>

          </div>

          <p className="text-secondary small">
            {device.description}
          </p>

          <div className="control-buttons mb-3">

            {device.commands.map((value) => (

              <button
                key={value}
                type="button"
                className={`btn ${
                  value === "STOP"
                    ? "btn-secondary"
                    : "btn-barbie"
                }`}
                disabled={
                  disabled ||
                  busy ||
                  (pending && value !== "STOP")
                }
                onClick={() => {
                  void onCommand(device.id, value);
                }}
              >

                {value}

              </button>

            ))}

          </div>

          {busy && (
            <p className="small text-secondary">
              Sending command...
            </p>
          )}

          <div className="control-feedback">

            <small className="text-secondary">
              Last command
            </small>

            {command ? (

              <>
                <div className="d-flex align-items-center justify-content-between mt-1">

                  <strong>
                    {command.value_command}
                  </strong>

                  <span
                    className={`badge ${getCommandClass(
                      command.command_status
                    )}`}
                  >
                    {command.command_status}
                  </span>

                </div>

                <small className="text-secondary">
                  {new Date(
                    command.time_command
                  ).toLocaleString()}
                </small>
              </>

            ) : (

              <p className="small mb-0">
                No commands recorded.
              </p>

            )}

          </div>

          <div className="small text-secondary mt-3">

            Last device update:{" "}

            {actuator?.updated
              ? new Date(
                  actuator.updated
                ).toLocaleString()
              : "Not reported"}

          </div>

        </div>

      </div>

    </div>
  );
}

export default ControlCard;
