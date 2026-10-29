import { sha256 } from "./sha2.js";
/** The only PQC address derivation scheme supported by qoin-web3.js. */
export const PqcAddressScheme = Object.freeze({
    CanonicalCBOR: 1
});
const certificateKeyTypes = {
    Falcon512: "falcon512",
    Falcon1024: "falcon1024",
    Dilithium3: "dilithium3",
    Dilithium5: "dilithium5"
};
export function getPqcCertKeyType(algorithm) {
    return certificateKeyTypes[algorithm];
}
/**
 * Compares algorithms using the qoin-shor certificate wire-type ordering.
 * This ordering is also used to select the public key that defines a
 * multi-PQC delegated address.
 */
export function comparePqcAlgorithms(left, right) {
    const leftType = getPqcCertKeyType(left);
    const rightType = getPqcCertKeyType(right);
    return leftType < rightType ? -1 : leftType > rightType ? 1 : 0;
}
export function sortPqcAlgorithms(algorithms) {
    return [...algorithms].sort(comparePqcAlgorithms);
}
export function createPqcCertPubkey(algorithm, publicKey) {
    return { type: getPqcCertKeyType(algorithm), publicKey: new Uint8Array(publicKey) };
}
export function createPqcCertificate(keypairs) {
    const publicKeys = keypairs.map((keypair) => createPqcCertPubkey(keypair.algorithm, keypair.publicKey));
    publicKeys.sort((left, right) => left.type < right.type ? -1 : left.type > right.type ? 1 : 0);
    return { publicKeys, version: PqcAddressScheme.CanonicalCBOR };
}
export function copyPqcCertificate(value) {
    assertCanonicalCertificateVersion(value.version);
    return {
        version: PqcAddressScheme.CanonicalCBOR,
        publicKeys: value.publicKeys.map((entry) => ({
            type: entry.type,
            publicKey: new Uint8Array(entry.publicKey)
        }))
    };
}
export function isSamePqcCertificate(left, right) {
    if (left.version !== PqcAddressScheme.CanonicalCBOR || right.version !== PqcAddressScheme.CanonicalCBOR) {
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
function assertCanonicalCertificateVersion(value) {
    if (value !== PqcAddressScheme.CanonicalCBOR) {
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
export function serializePqcCertPubkey(value) {
    return concatBytes([
        Uint8Array.of(0x82),
        encodeText(value.type),
        encodeByteString(new Uint8Array(value.publicKey))
    ]);
}
/**
 * Serializes the canonical two-field core-types SignPQCCert tuple used by
 * qoin-shor Version 1: [ publicKeys, version ].
 */
export function serializePqcCertificate(value) {
    assertCanonicalCertificateVersion(value.version);
    return concatBytes([
        Uint8Array.of(0x82),
        encodeCborHeader(4, value.publicKeys.length),
        ...value.publicKeys.map(serializePqcCertPubkey),
        encodeCborHeader(0, PqcAddressScheme.CanonicalCBOR)
    ]);
}
/** Returns a stable integrity digest for the complete canonical certificate. */
export function getPqcCertificateHash(value) {
    return sha256(serializePqcCertificate(value));
}
//# sourceMappingURL=pqc-certificate.js.map