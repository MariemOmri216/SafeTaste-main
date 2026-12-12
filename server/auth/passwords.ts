import bcrypt from "bcryptjs";
import { randomBytes, scrypt as callbackScrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(callbackScrypt);
const SALT_BYTES = 16;
const KEY_BYTES = 64;
const BCRYPT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

async function verifyLegacyScrypt(password: string, passwordHash: string): Promise<boolean> {
  const [algorithm, saltHex, keyHex] = passwordHash.split("$");
  if (
    algorithm !== "scrypt" ||
    !saltHex ||
    !keyHex ||
    !/^[0-9a-f]+$/i.test(saltHex) ||
    !/^[0-9a-f]+$/i.test(keyHex)
  ) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");
  const expectedKey = Buffer.from(keyHex, "hex");
  if (salt.length !== SALT_BYTES || expectedKey.length !== KEY_BYTES) {
    return false;
  }

  const actualKey = (await scrypt(password, salt, KEY_BYTES)) as Buffer;
  return timingSafeEqual(actualKey, expectedKey);
}

export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<{ valid: boolean; needsRehash: boolean }> {
  if (passwordHash.startsWith("scrypt$")) {
    return {
      valid: await verifyLegacyScrypt(password, passwordHash),
      needsRehash: true,
    };
  }

  if (!passwordHash.startsWith("$2") || new TextEncoder().encode(password).length > 72) {
    return { valid: false, needsRehash: false };
  }

  return {
    valid: await bcrypt.compare(password, passwordHash),
    needsRehash: false,
  };
}
