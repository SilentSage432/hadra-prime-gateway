export function registerPrimeWebsocket(server) {
  server.get("/ws/prime", { websocket: true }, (connection) => {
    console.log("🔮 PRIME Websocket client connected");

    connection.socket.send("HADRA-PRIME Live Stream Connected.");

    // Stream placeholder messages
    const interval = setInterval(() => {
      connection.socket.send(`[PRIME] Heartbeat ${new Date().toISOString()}`);
    }, 5000);

    connection.socket.on("close", () => clearInterval(interval));
  });
}

