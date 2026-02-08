export async function GET(request: Request) {
  // Simple WebSocket echo server for testing your hook
  const { socket, response } = await upgradeWebSocket(request);

  socket.accept();

  // Send test message every 10s
  const interval = setInterval(() => {
    socket.send(
      JSON.stringify({
        event: "capacity-update",
        data: {
          id: "1",
          capacity: 200 + Math.floor(Math.random() * 300),
          timestamp: Date.now(),
        },
      })
    );
  }, 10000);

  socket.onclose = () => clearInterval(interval);

  return response;
}
function upgradeWebSocket(
  request: Request
):
  | { socket: any; response: any }
  | PromiseLike<{ socket: any; response: any }> {
  throw new Error("Function not implemented.");
}
