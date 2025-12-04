import { TelemetryService } from "../../services/TelemetryService";

export default async function federationRoutes(app) {
  app.post("/telemetry", async (req) => {
    return TelemetryService.handleTelemetry(req.body);
  });

  app.post("/report", async (req) => {
    console.log("📨 Federation report:", req.body);
    return { ok: true };
  });
}

