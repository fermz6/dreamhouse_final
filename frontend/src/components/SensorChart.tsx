
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
  } from "recharts";
  
  import type { SensorReading } from "../types";
  
  interface SensorChartProps {
    readings: SensorReading[];
    title: string;
    unit: string;
  }
  
  function SensorChart({
    readings,
    title,
    unit,
  }: SensorChartProps) {
  
    // Sort readings from oldest to newest
    const chartData = [...readings]
      .sort(
        (a, b) =>
          new Date(a.time_reading).getTime() -
          new Date(b.time_reading).getTime()
      )
      .map((reading) => ({
        timestamp: new Date(
          reading.time_reading
        ).getTime(),
  
        value: Number(reading.reading_value),
      }))
      .filter(
        (reading) =>
          Number.isFinite(reading.value) &&
          Number.isFinite(reading.timestamp)
      );
  
    // Display a message if there are no readings
    if (chartData.length === 0) {
      return (
        <div className="alert alert-light text-center">
          No historical readings available.
        </div>
      );
    }
  
    // Calculate statistics
    const values = chartData.map(
      (reading) => reading.value
    );
  
    const minimum = Math.min(...values);
  
    const maximum = Math.max(...values);
  
    const average =
      values.reduce((sum, value) => sum + value, 0) /
      values.length;
  
    return (
      <div>
  
        <h5 className="text-barbie mb-3">
          {title}
        </h5>
  
        {/* Historical chart */}
  
        <div style={{ width: "100%", height: 320 }}>
  
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
  
            <LineChart
              data={chartData}
              margin={{
                top: 15,
                right: 25,
                left: 5,
                bottom: 15,
              }}
            >
  
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#f1dce7"
              />
  
              <XAxis
                dataKey="timestamp"
                type="number"
                scale="time"
                domain={["dataMin", "dataMax"]}
                tickFormatter={(timestamp) =>
                  new Date(timestamp).toLocaleTimeString(
                    [],
                    {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    }
                  )
                }
                tick={{ fontSize: 11 }}
                minTickGap={25}
              />
  
              <YAxis
                unit={` ${unit}`}
                tick={{ fontSize: 12 }}
                width={80}
              />
  
              <Tooltip
                labelFormatter={(timestamp) =>
                  new Date(
                    Number(timestamp)
                  ).toLocaleString()
                }
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #f8bbd0",
                }}
              />
  
              <Line
                type="linear"
                dataKey="value"
                name={title}
                unit={` ${unit}`}
                stroke="#e0218a"
                strokeWidth={3}
                dot={{ r: 3 }}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
  
            </LineChart>
  
          </ResponsiveContainer>
  
        </div>
  
        {/* Sensor statistics */}
  
        <div className="row g-3 mt-2">
  
          <div className="col-12 col-sm-4">
  
            <div className="history-stat">
  
              <small className="text-secondary">
                Minimum
              </small>
  
              <h4 className="text-barbie mb-0">
                {minimum.toFixed(1)} {unit}
              </h4>
  
            </div>
  
          </div>
  
          <div className="col-12 col-sm-4">
  
            <div className="history-stat">
  
              <small className="text-secondary">
                Average
              </small>
  
              <h4 className="text-barbie mb-0">
                {average.toFixed(1)} {unit}
              </h4>
  
            </div>
  
          </div>
  
          <div className="col-12 col-sm-4">
  
            <div className="history-stat">
  
              <small className="text-secondary">
                Maximum
              </small>
  
              <h4 className="text-barbie mb-0">
                {maximum.toFixed(1)} {unit}
              </h4>
  
            </div>
  
          </div>
  
        </div>
  
        <p className="text-secondary small mt-3 mb-0">
          {chartData.length} historical readings displayed
        </p>
  
      </div>
    );
  }
  
  export default SensorChart;
  