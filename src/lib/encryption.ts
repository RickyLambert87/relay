import "server-only";
import Cryptr from "cryptr";

let cachedCryptr: Cryptr | null = null;

function getCryptr(): Cryptr {
  if (cachedCryptr) {
    return cachedCryptr;
  }

  const key = process.env.ENCRYPTION_KEY?.trim();
  if (!key || key.length < 16) {
    throw new Error(
      "ENCRYPTION_KEY environment variable must be set (at least 16 characters).",
    );
  }

  cachedCryptr = new Cryptr(key);
  return cachedCryptr;
}

export const encrypt = (text: string) => getCryptr().encrypt(text);
export const decrypt = (text: string) => getCryptr().decrypt(text);
