"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.serializePqcCertificate = exports.serializePqcCertPubkey = exports.createPqcCertificate = exports.createPqcCertPubkey = exports.getPqcCertKeyType = void 0;
const certificateKeyTypes = {
    Falcon512: "falcon512",
    Falcon1024: "falcon1024",
    Dilithium3: "dilithium3",
    Dilithium5: "dilithium5"
};
function getPqcCertKeyType(algorithm) {
    return certificateKeyTypes[algorithm];
}
exports.getPqcCertKeyType = getPqcCertKeyType;
function createPqcCertPubkey(algorithm, publicKey) {
    return { type: getPqcCertKeyType(algorithm), publicKey: new Uint8Array(publicKey) };
}
exports.createPqcCertPubkey = createPqcCertPubkey;
function createPqcCertificate(keypairs, version = 0) {
    assertUint8(version, "certificate version");
    const publicKeys = keypairs.map((keypair) => createPqcCertPubkey(keypair.algorithm, keypair.publicKey));
    publicKeys.sort((left, right) => left.type < right.type ? -1 : left.type > right.type ? 1 : 0);
    return { publicKeys, version };
}
exports.createPqcCertificate = createPqcCertificate;
function assertUint8(value, name) {
    if (!Number.isInteger(value) || value < 0 || value > 0xff) {
        throw new TypeError(`${name} must be an unsigned 8-bit integer`);
    }
}
function concatBytes(parts) {
    const length = parts.reduce((total, part) => total + part.length, 0);
    const result = new Uint8Array(length);
    let offset = 0;
    for (const part of parts) {
        result.set(part, offset);
        offset += part.length;
    }
    return result;
}
function encodeCborHeader(majorType, value) {
    if (!Number.isSafeInteger(value) || value < 0) {
        throw new TypeError("invalid CBOR value");
    }
    const prefix = majorType << 5;
    if (value < 24) {
        return Uint8Array.of(prefix | value);
    }
    if (value <= 0xff) {
        return Uint8Array.of(prefix | 24, value);
    }
    if (value <= 0xffff) {
        return Uint8Array.of(prefix | 25, value >>> 8, value & 0xff);
    }
    if (value <= 0xffffffff) {
        return Uint8Array.of(prefix | 26, Math.floor(value / 0x1000000), (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff);
    }
    throw new TypeError("CBOR value is too large");
}
function encodeText(value) {
    const bytes = new TextEncoder().encode(value);
    if (bytes.length > 8192) {
        throw new TypeError("PQC certificate key type is too long");
    }
    return concatBytes([encodeCborHeader(3, bytes.length), bytes]);
}
function encodeByteString(value) {
    if (value.length > 2097152) {
        throw new TypeError("PQC certificate public key is too long");
    }
    return concatBytes([encodeCborHeader(2, value.length), value]);
}
/**
 * Serializes a public key exactly like qoin-shor PqcCertPubkey.MarshalCBOR.
 * The leading 0x81 is intentionally retained for address compatibility.
 */
function serializePqcCertPubkey(value) {
    return concatBytes([
        Uint8Array.of(0x81),
        encodeText(value.type),
        encodeByteString(new Uint8Array(value.publicKey))
    ]);
}
exports.serializePqcCertPubkey = serializePqcCertPubkey;
/**
 * Mirrors the current qoin-shor PQCCert.MarshalCBOR byte layout.
 * This legacy layout is not self-describing: qoin-shor writes a fixed 0x84
 * header and then emits each public key without a containing array header.
 */
function serializePqcCertificate(value) {
    assertUint8(value.version, "certificate version");
    return concatBytes([
        Uint8Array.of(0x84),
        ...value.publicKeys.map(serializePqcCertPubkey),
        encodeCborHeader(0, value.version)
    ]);
}
exports.serializePqcCertificate = serializePqcCertificate;
//# sourceMappingURL=pqc-certificate.js.map