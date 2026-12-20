"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPqcCertificateHash = exports.serializePqcCertificate = exports.serializePqcCertPubkey = exports.isSamePqcCertificate = exports.copyPqcCertificate = exports.createPqcCertificate = exports.createPqcCertPubkey = exports.sortPqcAlgorithms = exports.comparePqcAlgorithms = exports.getPqcCertKeyType = exports.PqcAddressScheme = void 0;
const sha2_js_1 = require("./sha2.js");
/** The only PQC address derivation scheme supported by qoin-web3.js. */
exports.PqcAddressScheme = Object.freeze({
    CanonicalCBOR: 1
});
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
/**
 * Compares algorithms using the qoin-shor certificate wire-type ordering.
 * This ordering is also used to select the public key that defines a
 * multi-PQC delegated address.
 */
function comparePqcAlgorithms(left, right) {
    const leftType = getPqcCertKeyType(left);
    const rightType = getPqcCertKeyType(right);
    return leftType < rightType ? -1 : leftType > rightType ? 1 : 0;
}
exports.comparePqcAlgorithms = comparePqcAlgorithms;
function sortPqcAlgorithms(algorithms) {
    return [...algorithms].sort(comparePqcAlgorithms);
}
exports.sortPqcAlgorithms = sortPqcAlgorithms;
function createPqcCertPubkey(algorithm, publicKey) {
    return { type: getPqcCertKeyType(algorithm), publicKey: new Uint8Array(publicKey) };
}
exports.createPqcCertPubkey = createPqcCertPubkey;
function createPqcCertificate(keypairs) {
    const publicKeys = keypairs.map((keypair) => createPqcCertPubkey(keypair.algorithm, keypair.publicKey));
    publicKeys.sort((left, right) => left.type < right.type ? -1 : left.type > right.type ? 1 : 0);
    return { publicKeys, version: exports.PqcAddressScheme.CanonicalCBOR };
}
exports.createPqcCertificate = createPqcCertificate;
function copyPqcCertificate(value) {
    assertCanonicalCertificateVersion(value.version);
    return {
        version: exports.PqcAddressScheme.CanonicalCBOR,
        publicKeys: value.publicKeys.map((entry) => ({
            type: entry.type,
            publicKey: new Uint8Array(entry.publicKey)
        }))
    };
}
exports.copyPqcCertificate = copyPqcCertificate;
function isSamePqcCertificate(left, right) {
    if (left.version !== exports.PqcAddressScheme.CanonicalCBOR || right.version !== exports.PqcAddressScheme.CanonicalCBOR) {
        return false;
    }
    if (left.version !== right.version || left.publicKeys.length !== right.publicKeys.length) {
        return false;
    }
    return left.publicKeys.every((entry, index) => {
        const other = right.publicKeys[index];
        return other != null && entry.type === other.type &&
            entry.publicKey.length === other.publicKey.length &&
            entry.publicKey.every((value, keyIndex) => value === other.publicKey[keyIndex]);
    });
}
exports.isSamePqcCertificate = isSamePqcCertificate;
function assertCanonicalCertificateVersion(value) {
    if (value !== exports.PqcAddressScheme.CanonicalCBOR) {
        throw new TypeError(`unsupported PQC certificate version: ${value}`);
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
 * Serializes a public key exactly like the qoin-shor Version 1
 * core-types SignPqcCertPubkey.MarshalCBOR representation.
 */
function serializePqcCertPubkey(value) {
    return concatBytes([
        Uint8Array.of(0x82),
        encodeText(value.type),
        encodeByteString(new Uint8Array(value.publicKey))
    ]);
}
exports.serializePqcCertPubkey = serializePqcCertPubkey;
/**
 * Serializes the canonical two-field core-types SignPQCCert tuple used by
 * qoin-shor Version 1: [ publicKeys, version ].
 */
function serializePqcCertificate(value) {
    assertCanonicalCertificateVersion(value.version);
    return concatBytes([
        Uint8Array.of(0x82),
        encodeCborHeader(4, value.publicKeys.length),
        ...value.publicKeys.map(serializePqcCertPubkey),
        encodeCborHeader(0, exports.PqcAddressScheme.CanonicalCBOR)
    ]);
}
exports.serializePqcCertificate = serializePqcCertificate;
/** Returns a stable integrity digest for the complete canonical certificate. */
function getPqcCertificateHash(value) {
    return (0, sha2_js_1.sha256)(serializePqcCertificate(value));
}
exports.getPqcCertificateHash = getPqcCertificateHash;
//# sourceMappingURL=pqc-certificate.js.map