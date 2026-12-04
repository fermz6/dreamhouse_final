export function formatDateTimeMs(
    value: string | number | Date
  ): string {
  
    const date = new Date(value);
  
    if (!Number.isFinite(date.getTime())) {
      return "Invalid date";
    }
  
    return date.toLocaleString("en-GB", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      fractionalSecondDigits: 3,
      hour12: false,
    });
  }