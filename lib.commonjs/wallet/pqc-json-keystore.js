"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.decryptPqcKeystore = exports.encryptPqcKeystore = exports.isPqcKeystoreJson = void 0;
const aes_1 = require("@noble/ciphers/aes");
const pqc_algorithm_js_1 = require("../crypto/pqc-algorithm.js");
const index_js_1 = require("../crypto/index.js");
const index_js_2 = require("../utils/index.js");
const zeroize_js_1 = require("../utils/zeroize.js");
const pqc_json_keystore_errors_js_1 = require("./pqc-json-keystore-errors.js");
const KEYSTORE_TYPE = "qoin-pqc-hd-keystore";
const KEYSTORE_VERSION = 1;
const MAX_JSON_LENGTH = 1024 * 1024;
const MAX_ALGORITHMS = 4;
const GCM_NONCE_LENGTH = 12;
const GCM_TAG_LENGTH = 16;
const AAD = (0, index_js_2.toUtf8Bytes)(`${KEYSTORE_TYPE}:${KEYSTORE_VERSION}`);
function encodeHex(value) {
    return (0, index_js_2.hexlify)(value).substring(2);
}
function decodeHex(value, name, expectedLength) {
    if (typeof (value) !== "string") {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError(`invalid ${name}`);
    }
    const hex = value.startsWith("0x") ? value.substring(2) : value;
    if (!hex.match(/^[0-9a-fA-F]*$/) || hex.length % 2 !== 0) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError(`invalid ${name}`);
    }
    const result = (0, index_js_2.getBytes)(`0x${hex}`);
    if (expectedLength != null && result.length !== expectedLength) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError(`invalid ${name} length`);
    }
    return result;
}
function requireObject(value, name) {
    if (value == null || typeof (value) !== "object" || Array.isArray(value)) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError(`invalid ${name}`);
    }
    return value;
}
function requireInteger(value, name) {
    if (typeof (value) !== "number" || !Number.isSafeInteger(value)) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError(`invalid ${name}`);
    }
    return value;
}
function requireString(value, name) {
    if (typeof (value) !== "string") {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError(`invalid ${name}`);
    }
    return value;
}
function getScryptParams(options) {
    const salt = (0, index_js_1.randomBytes)(32);
    const N = options.scrypt?.N == null ? (1 << 17) : options.scrypt.N;
    const r = options.scrypt?.r == null ? 8 : options.scrypt.r;
    const p = options.scrypt?.p == null ? 1 : options.scrypt.p;
    validateScryptParams(N, r, p);
    return { salt, N, r, p };
}
function validateScryptParams(N, r, p) {
    if (!Number.isSafeInteger(N) || N < (1 << 10) || N > (1 << 20) || (N & (N - 1)) !== 0) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("invalid scrypt N");
    }
    if (!Number.isSafeInteger(r) || r < 1 || r > 32) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("invalid scrypt r");
    }
    if (!Number.isSafeInteger(p) || p < 1 || p > 16) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("invalid scrypt p");
    }
}
function validateCommonPayload(data) {
    if (data.version !== 2) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("unsupported PQC backup version");
    }
    const entropy = decodeHex(data.mnemonicEntropy, "mnemonic entropy");
    if (entropy.length !== 16 && entropy.length !== 32) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("invalid mnemonic entropy length");
    }
    (0, zeroize_js_1.zeroize)(entropy);
    requireString(data.mnemonicLocale, "mnemonic locale");
    if (typeof (data.mnemonicPassphraseIncluded) !== "boolean" || typeof (data.mnemonicPassphraseRequired) !== "boolean") {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("invalid mnemonic passphrase metadata");
    }
    if (data.mnemonicPassphraseIncluded && typeof (data.mnemonicPassphrase) !== "string") {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("missing mnemonic passphrase");
    }
    if (data.mnemonicPassphraseIncluded && !data.mnemonicPassphraseRequired) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("invalid mnemonic passphrase metadata");
    }
    requireString(data.path, "path");
    const networkId = requireInteger(data.networkId, "network id");
    const derivationVersion = requireInteger(data.derivationVersion, "derivation version");
    if (networkId < 0 || derivationVersion < 1) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("invalid PQC derivation metadata");
    }
}
function validatePayload(value) {
    const data = requireObject(value, "PQC backup payload");
    validateCommonPayload(data);
    if (data.walletMode === "single") {
        if (!(0, pqc_algorithm_js_1.isPqcAlgorithm)(data.algorithm)) {
            throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("unsupported PQC algorithm");
        }
        requireString(data.expectedAddress, "expected address");
        return data;
    }
    if (data.walletMode === "multi") {
        if (!Array.isArray(data.algorithms) || data.algorithms.length < 1 || data.algorithms.length > MAX_ALGORITHMS) {
            throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("invalid PQC algorithm list");
        }
        const algorithms = data.algorithms;
        if (!algorithms.every(pqc_algorithm_js_1.isPqcAlgorithm) || new Set(algorithms).size !== algorithms.length) {
            throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("invalid PQC algorithm list");
        }
        if (data.accountType == null) {
            data.accountType = "delegated";
        }
        if (data.accountType !== "delegated" && data.accountType !== "multi-pqc") {
            throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("invalid PQC account type");
        }
        const addresses = requireObject(data.expectedAddresses, "expected addresses");
        for (const algorithm of algorithms) {
            requireString(addresses[algorithm], `${algorithm} expected address`);
        }
        requireString(data.expectedAddress, "expected multi PQC address");
        const certificateHash = requireString(data.certificateHash, "certificate hash");
        if (!certificateHash.match(/^0x[0-9a-fA-F]{64}$/)) {
            throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("invalid certificate hash");
        }
        return data;
    }
    throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("invalid PQC wallet mode");
}
function isPqcKeystoreJson(json) {
    if (typeof (json) !== "string" || json.length > MAX_JSON_LENGTH) {
        return false;
    }
    try {
        const data = JSON.parse(json);
        return data.type === KEYSTORE_TYPE && data.version === KEYSTORE_VERSION;
    }
    catch (error) {
        return false;
    }
}
exports.isPqcKeystoreJson = isPqcKeystoreJson;
async function encryptPqcKeystore(payload, password, options = {}) {
    validatePayload(payload);
    const { salt, N, r, p } = getScryptParams(options);
    const nonce = (0, index_js_1.randomBytes)(GCM_NONCE_LENGTH);
    const uuidRandom = (0, index_js_1.randomBytes)(16);
    const passwordBytes = typeof (password) === "string" ? (0, index_js_2.toUtf8Bytes)(password.normalize("NFKC")) : new Uint8Array(password);
    const plaintext = (0, index_js_2.toUtf8Bytes)(JSON.stringify(payload));
    let key = null;
    let sealed = null;
    try {
        key = (0, index_js_2.getBytes)(await (0, index_js_1.scrypt)(passwordBytes, salt, N, r, p, 32, options.progressCallback));
        sealed = (0, aes_1.gcm)(key, nonce, AAD).encrypt(plaintext);
        const ciphertext = sealed.slice(0, sealed.length - GCM_TAG_LENGTH);
        const tag = sealed.slice(sealed.length - GCM_TAG_LENGTH);
        const result = {
            version: 1,
            type: KEYSTORE_TYPE,
            id: (0, index_js_2.uuidV4)(uuidRandom),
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
    }
    finally {
        (0, zeroize_js_1.zeroize)(passwordBytes);
        (0, zeroize_js_1.zeroize)(plaintext);
        (0, zeroize_js_1.zeroize)(key);
        (0, zeroize_js_1.zeroize)(sealed);
        (0, zeroize_js_1.zeroize)(salt);
        (0, zeroize_js_1.zeroize)(nonce);
        (0, zeroize_js_1.zeroize)(uuidRandom);
    }
}
exports.encryptPqcKeystore = encryptPqcKeystore;
async function decryptPqcKeystore(json, password, progressCallback) {
    if (typeof (json) !== "string" || json.length > MAX_JSON_LENGTH) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError();
    }
    let data;
    try {
        data = requireObject(JSON.parse(json), "PQC keystore");
    }
    catch (error) {
        if (error instanceof pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError) {
            throw error;
        }
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError();
    }
    if (data.type !== KEYSTORE_TYPE || data.version !== KEYSTORE_VERSION) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError();
    }
    const crypto = requireObject(data.crypto, "crypto");
    if (crypto.cipher !== "aes-256-gcm" || crypto.kdf !== "scrypt") {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("unsupported PQC keystore crypto");
    }
    const cipherparams = requireObject(crypto.cipherparams, "cipher parameters");
    const kdfparams = requireObject(crypto.kdfparams, "KDF parameters");
    const N = requireInteger(kdfparams.n, "scrypt N");
    const r = requireInteger(kdfparams.r, "scrypt r");
    const p = requireInteger(kdfparams.p, "scrypt p");
    if (kdfparams.dklen !== 32) {
        throw new pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError("invalid scrypt key length");
    }
    validateScryptParams(N, r, p);
    const salt = decodeHex(kdfparams.salt, "scrypt salt", 32);
    const nonce = decodeHex(cipherparams.iv, "AES-GCM IV", GCM_NONCE_LENGTH);
    const ciphertext = decodeHex(crypto.ciphertext, "ciphertext");
    const tag = decodeHex(crypto.tag, "authentication tag", GCM_TAG_LENGTH);
    const passwordBytes = typeof (password) === "string" ? (0, index_js_2.toUtf8Bytes)(password.normalize("NFKC")) : new Uint8Array(password);
    let key = null;
    let sealed = null;
    let plaintext = null;
    try {
        key = (0, index_js_2.getBytes)(await (0, index_js_1.scrypt)(passwordBytes, salt, N, r, p, 32, progressCallback));
        sealed = (0, index_js_2.getBytes)(`0x${encodeHex(ciphertext)}${encodeHex(tag)}`);
        try {
            plaintext = (0, aes_1.gcm)(key, nonce, AAD).decrypt(sealed);
        }
        catch (error) {
            throw new pqc_json_keystore_errors_js_1.PqcKeystoreDecryptionError();
        }
        try {
            return validatePayload(JSON.parse((0, index_js_2.toUtf8String)(plaintext)));
        }
        catch (error) {
            if (error instanceof pqc_json_keystore_errors_js_1.PqcKeystoreDecryptionError) {
                throw error;
            }
            throw new pqc_json_keystore_errors_js_1.PqcKeystoreDecryptionError();
        }
    }
    finally {
        (0, zeroize_js_1.zeroize)(passwordBytes);
        (0, zeroize_js_1.zeroize)(key);
        (0, zeroize_js_1.zeroize)(sealed);
        (0, zeroize_js_1.zeroize)(plaintext);
        (0, zeroize_js_1.zeroize)(salt);
        (0, zeroize_js_1.zeroize)(nonce);
        (0, zeroize_js_1.zeroize)(ciphertext);
        (0, zeroize_js_1.zeroize)(tag);
    }
}
exports.decryptPqcKeystore = decryptPqcKeystore;
//# sourceMappingURL=pqc-json-keystore.js.map