import * as Crypto from "expo-crypto";
import { gcm } from "@noble/ciphers/aes.js";
import { bytesToUtf8, utf8ToBytes } from "@noble/ciphers/utils.js";
import { sha256 } from "@noble/hashes/sha2.js";

const DEFAULT_PEPPER = "livechatwebsitepepper";

function bytesToBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Derives a deterministic 256-bit AES key from two sorted user IDs and the app pepper,
 * matching the web client's Web Crypto SHA-256 + AES-GCM key derivation.
 */
export function deriveChatKey(userId1, userId2) {
  const sortedIds = [String(userId1), String(userId2)].sort().join("-");
  const pepper = process.env.EXPO_PUBLIC_CRYPTO_PEPPER || DEFAULT_PEPPER;
  return sha256(utf8ToBytes(sortedIds + pepper));
}

/**
 * Encrypts plain text using AES-256-GCM and returns a Base64 string of [12-byte IV + ciphertext].
 */
export function encryptMessage(plainText, key) {
  const iv = Crypto.getRandomBytes(12);
  const ciphertext = gcm(key, iv).encrypt(utf8ToBytes(plainText));

  const combined = new Uint8Array(iv.length + ciphertext.length);
  combined.set(iv, 0);
  combined.set(ciphertext, iv.length);

  return bytesToBase64(combined);
}

/**
 * Decrypts a Base64 [12-byte IV + ciphertext] string back into plain text.
 */
export function decryptMessage(encryptedBase64, key) {
  try {
    const combined = base64ToBytes(encryptedBase64);
    if (combined.length <= 12) {
      return "⚠️ Encrypted Message (Decryption failed)";
    }

    const iv = combined.slice(0, 12);
    const ciphertext = combined.slice(12);
    const plainBytes = gcm(key, iv).decrypt(ciphertext);

    return bytesToUtf8(plainBytes);
  } catch (error) {
    console.error("Decryption failed:", error);
    return "⚠️ Encrypted Message (Decryption failed)";
  }
}
