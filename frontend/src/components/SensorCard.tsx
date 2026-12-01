import type { SensorReading } from "../types";

interface SensorCardProps {
  label: string;
  reading?: SensorReading | null;
}

function SensorCard({ label, reading }: SensorCardProps) {

  const hasReading =
    reading !== null && reading !== undefined;

  const unit =
    reading?.unit === "C" ? "°C" : reading?.unit;

  return (
    <div className="device-row">

      <div>
        <div className="device-label">
          {label}
        </div>

        <small className="text-secondary">
          {hasReading
            ? new Date(
                reading.time_reading
              ).toLocaleString()
            : "No readings yet"}
        </small>
      </div>

      <div className="sensor-value">
        {hasReading
          ? `${reading.reading_value} ${unit ?? ""}`
          : "—"}
      </div>

    </div>
  );
}

export default SensorCard;
