import type { PqcKeyReference } from "./key-reference.js";
import type { PqcAlgorithm } from "./pqc-algorithm.js";

export type PqcCertKeyType = "falcon512" | "falcon1024" | "dilithium3" | "dilithium5";

export interface PqcKeypair {
    readonly version: number;
    readonly algorithm: PqcAlgorithm;
    readonly publicKey: Uint8Array;
    readonly keyRef: PqcKeyReference;
    readonly seed?: Uint8Array;
}

export interface PqcCertPubkey {
    readonly type: PqcCertKeyType;
    readonly publicKey: Uint8Array;
}

export interface PQCCert {
    readonly publicKeys: ReadonlyArray<PqcCertPubkey>;
    readonly version: number;
}

const certificateKeyTypes: Readonly<Record<PqcAlgorithm, PqcCertKeyType>> = {
    Falcon512: "falcon512",
    Falcon1024: "falcon1024",
    Dilithium3: "dilithium3",
    Dilithium5: "dilithium5"
};

export function getPqcCertKeyType(algorithm: PqcAlgorithm): PqcCertKeyType {
    return certificateKeyTypes[algorithm];
}

export function createPqcCertPubkey(algorithm: PqcAlgorithm, publicKey: Uint8Array): PqcCertPubkey {
    return { type: getPqcCertKeyType(algorithm), publicKey: new Uint8Array(publicKey) };
}

export function createPqcCertificate(keypairs: ReadonlyArray<PqcKeypair>, version = 0): PQCCert {
    assertUint8(version, "certificate version");
    const publicKeys = keypairs.map((keypair) => createPqcCertPubkey(keypair.algorithm, keypair.publicKey));
    publicKeys.sort((left, right) => left.type < right.type ? -1: left.type > right.type ? 1: 0);
    return { publicKeys, version };
}

function assertUint8(value: number, name: string): void {
    if (!Number.isInteger(value) || value < 0 || value > 0xff) {
        throw new TypeError(`${ name } must be an unsigned 8-bit integer`);
    }
}

function concatBytes(parts: ReadonlyArray<Uint8Array>): Uint8Array {
    const length = parts.reduce((total, part) => total + part.length, 0);
    const result = new Uint8Array(length);
    let offset = 0;
    for (const part of parts) {
        result.set(part, offset);
        offset += part.length;
    }
    return result;
}

function encodeCborHeader(majorType: number, value: number): Uint8Array {
    if (!Number.isSafeInteger(value) || value < 0) { throw new TypeError("invalid CBOR value"); }
    const prefix = majorType << 5;
    if (value < 24) { return Uint8Array.of(prefix | value); }
    if (value <= 0xff) { return Uint8Array.of(prefix | 24, value); }
    if (value <= 0xffff) { return Uint8Array.of(prefix | 25, value >>> 8, value & 0xff); }
    if (value <= 0xffffffff) {
        return Uint8Array.of(prefix | 26, Math.floor(value / 0x1000000), (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff);
    }
    throw new TypeError("CBOR value is too large");
}

function encodeText(value: string): Uint8Array {
    const bytes = new TextEncoder().encode(value);
    if (bytes.length > 8192) { throw new TypeError("PQC certificate key type is too long"); }
    return concatBytes([ encodeCborHeader(3, bytes.length), bytes ]);
}

function encodeByteString(value: Uint8Array): Uint8Array {
    if (value.length > 2097152) { throw new TypeError("PQC certificate public key is too long"); }
    return concatBytes([ encodeCborHeader(2, value.length), value ]);
}

/**
 * Serializes a public key exactly like qoin-shor PqcCertPubkey.MarshalCBOR.
 * The leading 0x81 is intentionally retained for address compatibility.
 */
export function serializePqcCertPubkey(value: PqcCertPubkey): Uint8Array {
    return concatBytes([
        Uint8Array.of(0x81),
        encodeText(value.type),
        encodeByteString(new Uint8Array(value.publicKey))
    ]);
}

/**
 * Mirrors the current qoin-shor PQCCert.MarshalCBOR byte layout.
 * This legacy layout is not self-describing: qoin-shor writes a fixed 0x84
 * header and then emits each public key without a containing array header.
 */
export function serializePqcCertificate(value: PQCCert): Uint8Array {
    assertUint8(value.version, "certificate version");
    return concatBytes([
        Uint8Array.of(0x84),
        ...value.publicKeys.map(serializePqcCertPubkey),
        encodeCborHeader(0, value.version)
    ]);
}
