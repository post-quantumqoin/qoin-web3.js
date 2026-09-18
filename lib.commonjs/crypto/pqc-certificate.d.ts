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
export declare function getPqcCertKeyType(algorithm: PqcAlgorithm): PqcCertKeyType;
export declare function createPqcCertPubkey(algorithm: PqcAlgorithm, publicKey: Uint8Array): PqcCertPubkey;
export declare function createPqcCertificate(keypairs: ReadonlyArray<PqcKeypair>, version?: number): PQCCert;
/**
 * Serializes a public key exactly like qoin-shor PqcCertPubkey.MarshalCBOR.
 * The leading 0x81 is intentionally retained for address compatibility.
 */
export declare function serializePqcCertPubkey(value: PqcCertPubkey): Uint8Array;
/**
 * Mirrors the current qoin-shor PQCCert.MarshalCBOR byte layout.
 * This legacy layout is not self-describing: qoin-shor writes a fixed 0x84
 * header and then emits each public key without a containing array header.
 */
export declare function serializePqcCertificate(value: PQCCert): Uint8Array;
//# sourceMappingURL=pqc-certificate.d.ts.map