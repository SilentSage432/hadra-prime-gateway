import { enforceYubiKey } from "../../auth/yubi_gate";

export default async function operatorRoutes(app) {
  app.post("/notify", async (req) => {
    enforceYubiKey("operator_notify");
    console.log("🔔 Operator Notification:", req.body);
    return { delivered: true };
  });
}

