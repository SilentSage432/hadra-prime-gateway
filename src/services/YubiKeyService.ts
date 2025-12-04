export class YubiKeyService {
  static validate(action: string) {
    console.log(`🔐 YubiKey validation requested for action: ${action}`);
    return true; // Placeholder
  }
}

