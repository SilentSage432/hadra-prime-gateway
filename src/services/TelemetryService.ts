export class TelemetryService {
  static handleTelemetry(payload: any) {
    console.log("📡 Telemetry received:", payload);
    return { ok: true };
  }
}

