
interface ConnectionStatusProps {
    connected: boolean;
    loading?: boolean;
  }
  
  function ConnectionStatus({
    connected,
    loading = false,
  }: ConnectionStatusProps) {
  
    const status = loading
      ? "connecting"
      : connected
        ? "connected"
        : "disconnected";
  
    return (
      <span
        className={`connection-status ${status}`}
        role="status"
      >
        {loading
          ? "Connecting to API..."
          : connected
            ? "API Connected"
            : "API Disconnected"}
      </span>
    );
  }
  
  export default ConnectionStatus;
  
