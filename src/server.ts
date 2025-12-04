import Fastify from "fastify";
import dotenv from "dotenv";
dotenv.config();

// Import PRIME (core brain)
// MUST include .ts extension for ESM resolver
import {
  processCommand,
  getStatus,
  subscribeLogs,
} from "../../hadra-prime-core/src/index.ts";

// (Removed obsolete WebSocket scaffolding — PRIME Gateway uses SSE)

const server = Fastify();

// ---------------------------------------------------------
//  REST ENDPOINT: /command  (send a command to PRIME)
// ---------------------------------------------------------
server.post("/command", async (req, res) => {
  try {
    const { input } = req.body as { input?: string };
    if (!input) {
      return res.status(400).send({ error: "Missing input" });
    }

    const result = await processCommand(input);
    return res.send({ ok: true, result });
  } catch (err) {
    console.error("Command error:", err);
    return res.status(500).send({ error: "Internal gateway error" });
  }
});

// ---------------------------------------------------------
//  REST ENDPOINT: /status  (snapshot of PRIME state)
// ---------------------------------------------------------
server.get("/status", (req, res) => {
  try {
    const status = getStatus();
    return res.send(status);
  } catch (err) {
    console.error("Status error:", err);
    return res.status(500).send({ error: "Internal gateway error" });
  }
});

// ---------------------------------------------------------
//  SERVER-SENT EVENTS: /logs  (live logs from PRIME)
// ---------------------------------------------------------
// FIXED: PRIME Log Stream — SSE must send initial connection event
server.get("/logs", async (req, res) => {
  // Set up SSE headers
  res.raw.setHeader("Content-Type", "text/event-stream");
  res.raw.setHeader("Cache-Control", "no-cache");
  res.raw.setHeader("Connection", "keep-alive");
  res.raw.flushHeaders();

  // NEW: Initial event (this was missing, causing UI to hang forever)
  res.raw.write(`event: connected\ndata: PRIME log stream initialized\n\n`);

  const unsubscribe = subscribeLogs((msg) => {
    try {
      // Format log entry as JSON for proper SSE event structure
      const logEntry = typeof msg === "string" ? msg : JSON.stringify(msg);
      res.raw.write(`event: log\ndata: ${logEntry}\n\n`);
    } catch (err) {
      // Client disconnected, cleanup
      unsubscribe();
    }
  });

  req.raw.on("close", () => {
    unsubscribe();
    if (!res.raw.destroyed) {
      res.raw.end();
    }
  });

  // Keep connection alive - don't send normal response
  return res;
});

// ---------------------------------------------------------
//  SERVER-SENT EVENTS: /prime/logs  (same endpoint, under /prime prefix)
// ---------------------------------------------------------
server.get("/prime/logs", async (req, res) => {
  // Set up SSE headers
  res.raw.setHeader("Content-Type", "text/event-stream");
  res.raw.setHeader("Cache-Control", "no-cache");
  res.raw.setHeader("Connection", "keep-alive");
  res.raw.flushHeaders();

  // Initial event
  res.raw.write(`event: connected\ndata: PRIME log stream initialized\n\n`);

  const unsubscribe = subscribeLogs((msg) => {
    try {
      const logEntry = typeof msg === "string" ? msg : JSON.stringify(msg);
      res.raw.write(`event: log\ndata: ${logEntry}\n\n`);
    } catch (err) {
      unsubscribe();
    }
  });

  req.raw.on("close", () => {
    unsubscribe();
    if (!res.raw.destroyed) {
      res.raw.end();
    }
  });

  return res;
});

// ------------------------------
// Start Server
// ------------------------------
const PORT = process.env.PRIME_GATEWAY_PORT || 7077;

server.listen({ port: PORT, host: "0.0.0.0" }, () =>
  console.log(`🌐 HADRA-PRIME Gateway running on port ${PORT}`)
);

