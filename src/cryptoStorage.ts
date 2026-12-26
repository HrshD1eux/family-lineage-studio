import type { FamilyProject } from './types';

const MAGIC = 'FTREE1';
const ITERATIONS = 250_000;

function toBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function fromBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

async function deriveKey(
  password: string,
  salt: Uint8Array,
  iterations = ITERATIONS
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptProject(
  project: FamilyProject,
  password: string
): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const plaintext = new TextEncoder().encode(JSON.stringify(project));
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    plaintext
  );
  return JSON.stringify(
    {
      format: MAGIC,
      alg: 'AES-256-GCM',
      kdf: 'PBKDF2-SHA256',
      iterations: ITERATIONS,
      salt: toBase64(salt),
      iv: toBase64(iv),
      ciphertext: toBase64(new Uint8Array(cipherBuf)),
    },
    null,
    2
  );
}

export async function decryptProject(
  rawText: string,
  password: string
): Promise<FamilyProject> {
  const payload = JSON.parse(rawText);
  if (
    !payload ||
    typeof payload !== 'object' ||
    payload.format !== MAGIC ||
    (payload.alg && payload.alg !== 'AES-256-GCM') ||
    (payload.kdf && payload.kdf !== 'PBKDF2-SHA256') ||
    typeof payload.salt !== 'string' ||
    typeof payload.iv !== 'string' ||
    typeof payload.ciphertext !== 'string'
  ) {
    throw new Error('Not a valid encrypted .ftree file.');
  }
  const salt = fromBase64(payload.salt);
  const iv = fromBase64(payload.iv);
  const ciphertext = fromBase64(payload.ciphertext);
  if (salt.length < 8 || iv.length !== 12 || ciphertext.length < 16) {
    throw new Error('Corrupted .ftree cryptographic envelope.');
  }
  const iterations = Math.max(ITERATIONS, Math.trunc(Number(payload.iterations) || ITERATIONS));
  const key = await deriveKey(password, salt, iterations);
  const plainBuf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    ciphertext as BufferSource
  );
  const parsed = JSON.parse(new TextDecoder().decode(plainBuf));
  if (!parsed?.paternal || !parsed?.maternal) {
    throw new Error('Decrypted payload is missing lineage data.');
  }
  return parsed as FamilyProject;
}
