import type { Actuator } from "../types";

interface ActuatorCardProps {
  label: string;
  actuator?: Actuator;
}

function ActuatorCard({
  label,
  actuator,
}: ActuatorCardProps) {

  const state = actuator?.current_state;

  const getStateClass = (): string => {
    switch (state?.toUpperCase()) {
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

  return (
    <div className="device-row">

      <div>
        <div className="device-label">
          {label}
        </div>

        <small className="text-secondary">
          {actuator?.updated
            ? new Date(
                actuator.updated
              ).toLocaleString()
            : "No state reported"}
        </small>
      </div>

      <span className={`badge ${getStateClass()}`}>
        {state ?? "UNKNOWN"}
      </span>

    </div>
  );
}

export default ActuatorCard;

  