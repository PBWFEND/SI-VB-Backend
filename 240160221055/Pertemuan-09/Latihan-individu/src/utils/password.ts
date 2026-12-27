import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const ALGORITHM = "scrypt";
const SALT_BYTES = 16;
const KEY_LENGTH = 64;

const deriveKey = (password: string, salt: string): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(derivedKey);
    });
  });
};

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(SALT_BYTES).toString("hex");
  const derivedKey = await deriveKey(password, salt);

  return `${ALGORITHM}:${salt}:${derivedKey.toString("hex")}`;
};

export const verifyPassword = async (
  password: string,
  storedHash: string
): Promise<boolean> => {
  const parts = storedHash.split(":");

  if (parts.length !== 3) {
    return false;
  }

  const [algorithm, salt, keyHex] = parts;

  if (
    algorithm !== ALGORITHM ||
    !salt ||
    !keyHex ||
    !/^[0-9a-f]+$/i.test(salt) ||
    !/^[0-9a-f]+$/i.test(keyHex)
  ) {
    return false;
  }

  const storedKey = Buffer.from(keyHex, "hex");

  if (storedKey.length !== KEY_LENGTH) {
    return false;
  }

  const derivedKey = await deriveKey(password, salt);

  if (derivedKey.length !== storedKey.length) {
    return false;
  }

  return timingSafeEqual(derivedKey, storedKey);
};

// Hash dummy untuk menjaga waktu respons login relatif seragam
// ketika email tidak ditemukan di database.
const DUMMY_PASSWORD_HASH =
  "scrypt:00000000000000000000000000000000:" + "00".repeat(KEY_LENGTH);

export const verifyDummyPassword = async (password: string): Promise<void> => {
  await verifyPassword(password, DUMMY_PASSWORD_HASH);
};
