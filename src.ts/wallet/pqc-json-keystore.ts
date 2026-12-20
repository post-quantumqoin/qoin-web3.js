import { gcm } from "@noble/ciphers/aes";

import { isPqcAlgorithm } from "../crypto/pqc-algorithm.js";
import { randomBytes, scrypt } from "../crypto/index.js";
import { getBytes, hexlify, toUtf8Bytes, toUtf8String, uuidV4 } from "../utils/index.js";
import { zeroize } from "../utils/zeroize.js";
import { InvalidPqcKeystoreError, PqcKeystoreDecryptionError } from "./pqc-json-keystore-errors.js";

import type {
    MultiPqcHDWalletBackupPayload, PqcEncryptedJson, PqcEncryptOptions,
    PqcHDWalletBackupPayload, PqcWalletBackupPayload
} from "./pqc-json-keystore-types.js";

const KEYSTORE_TYPE = "qoin-pqc-hd-keystore";
const KEYSTORE_VERSION = 1;
const MAX_JSON_LENGTH = 1024 * 1024;
const MAX_ALGORITHMS = 4;
const GCM_NONCE_LENGTH = 12;
const GCM_TAG_LENGTH = 16;
const AAD = toUtf8Bytes(`${ KEYSTORE_TYPE }:${ KEYSTORE_VERSION }`);

function encodeHex(value: Uint8Array): string {
    return hexlify(value).substring(2);
}

function decodeHex(value: unknown, name: string, expectedLength?: number): Uint8Array {
    if (typeof(value) !== "string") { throw new InvalidPqcKeystoreError(`invalid ${ name }`); }
    const hex = value.startsWith("0x") ? value.substring(2): value;
    if (!hex.match(/^[0-9a-fA-F]*$/) || hex.length % 2 !== 0) {
        throw new InvalidPqcKeystoreError(`invalid ${ name }`);
    }
    const result = getBytes(`0x${ hex }`);
    if (expectedLength != null && result.length !== expectedLength) {
        throw new InvalidPqcKeystoreError(`invalid ${ name } length`);
    }
    return result;
}

function requireObject(value: unknown, name: string): Record<string, unknown> {
    if (value == null || typeof(value) !== "object" || Array.isArray(value)) {
        throw new InvalidPqcKeystoreError(`invalid ${ name }`);
    }
    return value as Record<string, unknown>;
}

function requireInteger(value: unknown, name: string): number {
    if (typeof(value) !== "number" || !Number.isSafeInteger(value)) {
        throw new InvalidPqcKeystoreError(`invalid ${ name }`);
    }
    return value;
}

function requireString(value: unknown, name: string): string {
    if (typeof(value) !== "string") { throw new InvalidPqcKeystoreError(`invalid ${ name }`); }
    return value;
}

function getScryptParams(options: PqcEncryptOptions): { salt: Uint8Array; N: number; r: number; p: number } {
    const salt = randomBytes(32);
    const N = options.scrypt?.N == null ? (1 << 17): options.scrypt.N;
    const r = options.scrypt?.r == null ? 8: options.scrypt.r;
    const p = options.scrypt?.p == null ? 1: options.scrypt.p;
    validateScryptParams(N, r, p);
    return { salt, N, r, p };
}

function validateScryptParams(N: number, r: number, p: number): void {
    if (!Number.isSafeInteger(N) || N < (1 << 10) || N > (1 << 20) || (N & (N - 1)) !== 0) {
        throw new InvalidPqcKeystoreError("invalid scrypt N");
    }
    if (!Number.isSafeInteger(r) || r < 1 || r > 32) { throw new InvalidPqcKeystoreError("invalid scrypt r"); }
    if (!Number.isSafeInteger(p) || p < 1 || p > 16) { throw new InvalidPqcKeystoreError("invalid scrypt p"); }
}

function validateCommonPayload(data: Record<string, unknown>): void {
    if (data.version !== 2) { throw new InvalidPqcKeystoreError("unsupported PQC backup version"); }
    const entropy = decodeHex(data.mnemonicEntropy, "mnemonic entropy");
    if (entropy.length !== 16 && entropy.length !== 32) { throw new InvalidPqcKeystoreError("invalid mnemonic entropy length"); }
    zeroize(entropy);
    requireString(data.mnemonicLocale, "mnemonic locale");
    if (typeof(data.mnemonicPassphraseIncluded) !== "boolean" || typeof(data.mnemonicPassphraseRequired) !== "boolean") {
        throw new InvalidPqcKeystoreError("invalid mnemonic passphrase metadata");
    }
    if (data.mnemonicPassphraseIncluded && typeof(data.mnemonicPassphrase) !== "string") {
        throw new InvalidPqcKeystoreError("missing mnemonic passphrase");
    }
    if (data.mnemonicPassphraseIncluded && !data.mnemonicPassphraseRequired) {
        throw new InvalidPqcKeystoreError("invalid mnemonic passphrase metadata");
    }
    requireString(data.path, "path");
    const networkId = requireInteger(data.networkId, "network id");
    const derivationVersion = requireInteger(data.derivationVersion, "derivation version");
    if (networkId < 0 || derivationVersion < 1) { throw new InvalidPqcKeystoreError("invalid PQC derivation metadata"); }
}

function validatePayload(value: unknown): PqcWalletBackupPayload {
    const data = requireObject(value, "PQC backup payload");
    validateCommonPayload(data);

    if (data.walletMode === "single") {
        if (!isPqcAlgorithm(data.algorithm)) { throw new InvalidPqcKeystoreError("unsupported PQC algorithm"); }
        requireString(data.expectedAddress, "expected address");
        return data as unknown as PqcHDWalletBackupPayload;
    }

    if (data.walletMode === "multi") {
        if (!Array.isArray(data.algorithms) || data.algorithms.length < 1 || data.algorithms.length > MAX_ALGORITHMS) {
            throw new InvalidPqcKeystoreError("invalid PQC algorithm list");
        }
        const algorithms = data.algorithms;
        if (!algorithms.every(isPqcAlgorithm) || new Set(algorithms).size !== algorithms.length) {
            throw new InvalidPqcKeystoreError("invalid PQC algorithm list");
        }
        if (data.accountType == null) { data.accountType = "delegated"; }
        if (data.accountType !== "delegated" && data.accountType !== "multi-pqc") {
            throw new InvalidPqcKeystoreError("invalid PQC account type");
        }
        const addresses = requireObject(data.expectedAddresses, "expected addresses");
        for (const algorithm of algorithms) { requireString(addresses[algorithm], `${ algorithm } expected address`); }
        requireString(data.expectedAddress, "expected multi PQC address");
        const certificateHash = requireString(data.certificateHash, "certificate hash");
        if (!certificateHash.match(/^0x[0-9a-fA-F]{64}$/)) {
            throw new InvalidPqcKeystoreError("invalid certificate hash");
        }
        return data as unknown as MultiPqcHDWalletBackupPayload;
    }

    throw new InvalidPqcKeystoreError("invalid PQC wallet mode");
}

export function isPqcKeystoreJson(json: string): boolean {
    if (typeof(json) !== "string" || json.length > MAX_JSON_LENGTH) { return false; }
    try {
        const data = JSON.parse(json) as Record<string, unknown>;
        return data.type === KEYSTORE_TYPE && data.version === KEYSTORE_VERSION;
    } catch (error) { return false; }
}

export async function encryptPqcKeystore(
    payload: PqcWalletBackupPayload,
    password: string | Uint8Array,
    options: PqcEncryptOptions = {}
): Promise<string> {
    validatePayload(payload);
    const { salt, N, r, p } = getScryptParams(options);
    const nonce = randomBytes(GCM_NONCE_LENGTH);
    const uuidRandom = randomBytes(16);
    const passwordBytes = typeof(password) === "string" ? toUtf8Bytes(password.normalize("NFKC")): new Uint8Array(password);
    const plaintext = toUtf8Bytes(JSON.stringify(payload));
    let key: Uint8Array | null = null;
    let sealed: Uint8Array | null = null;
    try {
        key = getBytes(await scrypt(passwordBytes, salt, N, r, p, 32, options.progressCallback));
        sealed = gcm(key, nonce, AAD).encrypt(plaintext);
        const ciphertext = sealed.slice(0, sealed.length - GCM_TAG_LENGTH);
        const tag = sealed.slice(sealed.length - GCM_TAG_LENGTH);
        const result: PqcEncryptedJson = {
            version: 1,
            type: KEYSTORE_TYPE,
            id: uuidV4(uuidRandom),
            crypto: {
                cipher: "aes-256-gcm",
                ciphertext: encodeHex(ciphertext),
                cipherparams: { iv: encodeHex(nonce) },
                kdf: "scrypt",
                kdfparams: { salt: encodeHex(salt), n: N, r, p, dklen: 32 },
                tag: encodeHex(tag)
            }
        };
        return JSON.stringify(result);
    } finally {
        zeroize(passwordBytes); zeroize(plaintext); zeroize(key); zeroize(sealed);
        zeroize(salt); zeroize(nonce); zeroize(uuidRandom);
    }
}

export async function decryptPqcKeystore(
    json: string,
    password: string | Uint8Array,
    progressCallback?: PqcEncryptOptions["progressCallback"]
): Promise<PqcWalletBackupPayload> {
    if (typeof(json) !== "string" || json.length > MAX_JSON_LENGTH) { throw new InvalidPqcKeystoreError(); }
    let data: Record<string, unknown>;
    try { data = requireObject(JSON.parse(json), "PQC keystore"); }
    catch (error) {
        if (error instanceof InvalidPqcKeystoreError) { throw error; }
        throw new InvalidPqcKeystoreError();
    }
    if (data.type !== KEYSTORE_TYPE || data.version !== KEYSTORE_VERSION) { throw new InvalidPqcKeystoreError(); }
    const crypto = requireObject(data.crypto, "crypto");
    if (crypto.cipher !== "aes-256-gcm" || crypto.kdf !== "scrypt") { throw new InvalidPqcKeystoreError("unsupported PQC keystore crypto"); }
    const cipherparams = requireObject(crypto.cipherparams, "cipher parameters");
    const kdfparams = requireObject(crypto.kdfparams, "KDF parameters");
    const N = requireInteger(kdfparams.n, "scrypt N");
    const r = requireInteger(kdfparams.r, "scrypt r");
    const p = requireInteger(kdfparams.p, "scrypt p");
    if (kdfparams.dklen !== 32) { throw new InvalidPqcKeystoreError("invalid scrypt key length"); }
    validateScryptParams(N, r, p);
    const salt = decodeHex(kdfparams.salt, "scrypt salt", 32);
    const nonce = decodeHex(cipherparams.iv, "AES-GCM IV", GCM_NONCE_LENGTH);
    const ciphertext = decodeHex(crypto.ciphertext, "ciphertext");
    const tag = decodeHex(crypto.tag, "authentication tag", GCM_TAG_LENGTH);
    const passwordBytes = typeof(password) === "string" ? toUtf8Bytes(password.normalize("NFKC")): new Uint8Array(password);
    let key: Uint8Array | null = null;
    let sealed: Uint8Array | null = null;
    let plaintext: Uint8Array | null = null;
    try {
        key = getBytes(await scrypt(passwordBytes, salt, N, r, p, 32, progressCallback));
        sealed = getBytes(`0x${ encodeHex(ciphertext) }${ encodeHex(tag) }`);
        try { plaintext = gcm(key, nonce, AAD).decrypt(sealed); }
        catch (error) { throw new PqcKeystoreDecryptionError(); }
        try { return validatePayload(JSON.parse(toUtf8String(plaintext))); }
        catch (error) {
            if (error instanceof PqcKeystoreDecryptionError) { throw error; }
            throw new PqcKeystoreDecryptionError();
        }
    } finally {
        zeroize(passwordBytes); zeroize(key); zeroize(sealed); zeroize(plaintext);
        zeroize(salt); zeroize(nonce); zeroize(ciphertext); zeroize(tag);
    }
}
