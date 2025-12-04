import { YubiKeyService } from "../services/YubiKeyService";

export function enforceYubiKey(action: string) {
  const ok = YubiKeyService.validate(action);
  if (!ok) throw new Error("❌ YubiKey authentication failed.");
}

