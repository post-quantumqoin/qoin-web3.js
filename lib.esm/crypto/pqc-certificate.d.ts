import type { PqcKeyReference } from "./key-reference.js";
import type { PqcAlgorithm } from "./pqc-algorithm.js";
export type PqcCertKeyType = "falcon512" | "falcon1024" | "dilithium3" | "dilithium5";
/** The only PQC address derivation scheme supported by qoin-web3.js. */
export declare const PqcAddressScheme: Readonly<{
    readonly CanonicalCBOR: 1;
}>;
export type PqcAddressScheme = typeof PqcAddressScheme[keyof typeof PqcAddressScheme];
export interface PqcKeypair {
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
    readonly version: typeof PqcAddressScheme.CanonicalCBOR;
}
export declare function getPqcCertKeyType(algorithm: PqcAlgorithm): PqcCertKeyType;
/**
 * Compares algorithms using the qoin-shor certificate wire-type ordering.
 * This ordering is also used to select the public key that defines a
 * multi-PQC delegated address.
 */
export declare function comparePqcAlgorithms(left: PqcAlgorithm, right: PqcAlgorithm): number;
export declare function sortPqcAlgorithms(algorithms: readonly PqcAlgorithm[]): readonly PqcAlgorithm[];
export declare function createPqcCertPubkey(algorithm: PqcAlgorithm, publicKey: Uint8Array): PqcCertPubkey;
export declare function createPqcCertificate(keypairs: ReadonlyArray<PqcKeypair>): PQCCert;
export declare function copyPqcCertificate(value: PQCCert): PQCCert;
export declare function isSamePqcCertificate(left: PQCCert, right: PQCCert): boolean;
/**
 * Serializes a public key exactly like the qoin-shor Version 1
 * core-types SignPqcCertPubkey.MarshalCBOR representation.
 */
export declare function serializePqcCertPubkey(value: PqcCertPubkey): Uint8Array;
/**
 * Serializes the canonical two-field core-types SignPQCCert tuple used by
 * qoin-shor Version 1: [ publicKeys, version ].
 */
export declare function serializePqcCertificate(value: PQCCert): Uint8Array;
/** Returns a stable integrity digest for the complete canonical certificate. */
export declare function getPqcCertificateHash(value: PQCCert): string;
//# sourceMappingURL=pqc-certificate.d.ts.map