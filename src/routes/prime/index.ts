import { PrimeBridge } from "../../services/PrimeBridge";
import { enforceYubiKey } from "../../auth/yubi_gate";

export default async function primeRoutes(app) {

  app.get("/status", async () => {
    return { status: "gateway-online" };
  });

  app.post("/input", async (req) => {
    enforceYubiKey("prime_input");
    return PrimeBridge.send(req.body);
  });

  app.get("/diagnostics", async () => {
    return PrimeBridge.diagnostics();
  });
}

