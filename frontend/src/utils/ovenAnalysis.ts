
export interface SignalEvent {
    deviceId: number;
    state: string;
    timestamp: string;
  }
  
  export interface OvenCycle {
    id: string;
    startTime: number;
    endTime: number | null;
    duration: number | null;
    status: "COMPLETED" | "INCOMPLETE";
  }
  
  export const EXPECTED_DURATION = 10;
  
  // Convert digital states into numeric values
  export function stateToNumber(
    state: string
  ): number | null {
  
    switch (state.toUpperCase()) {
  
      case "ON":
      case "HIGH":
      case "PRESSED":
      case "1":
        return 1;
  
      case "OFF":
      case "LOW":
      case "RELEASED":
      case "0":
        return 0;
  
      default:
        return null;
    }
  }
  
  // Detect NE555 cycles
  export function detectOvenCycles(
    events: SignalEvent[]
  ): OvenCycle[] {
  
    const timerEvents = events
      .filter((event) => event.deviceId === 22)
      .map((event) => ({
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
  
    const cycles: OvenCycle[] = [];
  
    let previousValue: number | null = null;
  
    let startTime: number | null = null;
  
    for (const event of timerEvents) {
  
      // Rising edge: LOW to HIGH
      if (
        previousValue === 0 &&
        event.value === 1
      ) {
        startTime = event.timestamp;
      }
  
      // Falling edge: HIGH to LOW
      if (
        previousValue === 1 &&
        event.value === 0 &&
        startTime !== null
      ) {
  
        const duration =
          (event.timestamp - startTime) / 1000;
  
        cycles.push({
          id: `cycle-${startTime}-${cycles.length}`,
          startTime: startTime,
          endTime: event.timestamp,
          duration: duration,
          status: "COMPLETED",
        });
  
        startTime = null;
      }
  
      previousValue = event.value;
    }
  
    // Cycle without a recorded falling edge
    if (startTime !== null) {
  
      cycles.push({
        id: `cycle-${startTime}-${cycles.length}`,
        startTime: startTime,
        endTime: null,
        duration: null,
        status: "INCOMPLETE",
      });
  
    }
  
    // Return newest cycles first
    return cycles.reverse();
  }
  
  // Calculate absolute percentage error
  export function calculateTimingError(
    duration: number
  ): number {
  
    return (
      Math.abs(duration - EXPECTED_DURATION) /
      EXPECTED_DURATION
    ) * 100;
  }
  