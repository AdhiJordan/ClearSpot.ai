export async function GET() {
  // Simple echo server for Task 2.1 testing
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const { socket, response } = Object.values(new WebSocket())[0];

  socket.accept();

  // Send mock alarm data every 5 seconds
  const alarms = [
    {
      id: "alarm-123",
      siteId: "site-1",
      severity: "high",
      message: "Inverter fault detected",
      status: "active",
    },
    {
      id: "alarm-124",
      siteId: "site-2",
      severity: "medium",
      message: "Temperature warning",
      status: "active",
    },
  ];

  const interval = setInterval(() => {
    const alarm = alarms[Math.floor(Math.random() * alarms.length)];
    socket.send(
      JSON.stringify({
        event: "alarm.created",
        data: alarm,
      })
    );
  }, 5000);

  socket.addEventListener("close", () => clearInterval(interval));

  return response;
}
