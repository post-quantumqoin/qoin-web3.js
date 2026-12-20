import type { PQCCert } from "./pqc-certificate.js";
import type { PqcAlgorithm } from "./pqc-algorithm.js";

/**
 * Signature type identifiers defined by core-types SigType.
 */
export enum SignatureType {
    Secp256k1 = 1,
    BLS = 2,

    // Outer transaction signature types.
    Delegated = 3,
    MultiPqc = 4,

    // Inner PQC algorithm signature types.
    Falcon512 = 5,
    Falcon1024 = 6,
    Dilithium3 = 7,
    Dilithium5 = 8
}

export type PqcAlgorithmSignatureType =
    | SignatureType.Falcon512
    | SignatureType.Falcon1024
    | SignatureType.Dilithium3
    | SignatureType.Dilithium5;

export function getPqcAlgorithmSignatureType(algorithm: PqcAlgorithm): PqcAlgorithmSignatureType {
    switch (algorithm) {
        case "Falcon512": return SignatureType.Falcon512;
        case "Falcon1024": return SignatureType.Falcon1024;
        case "Dilithium3": return SignatureType.Dilithium3;
        case "Dilithium5": return SignatureType.Dilithium5;
    }
}

/**
 * A raw signature produced by one post-quantum algorithm.
 *
 */
export interface PqcAlgorithmSignature {
    readonly type: PqcAlgorithmSignatureType;
    readonly data: Uint8Array;
}

/**
 * The complete on-chain signature envelope.
 *
 */
interface PqcSignatureEnvelopeBase {
    /** Must be present and empty; undefined would change the wire encoding. */
    readonly data: Uint8Array;
    readonly pqcSignatures: readonly PqcAlgorithmSignature[];
    readonly pqcCert: PQCCert;
}

/** Ethereum-compatible delegated transaction signature used by current wallets. */
export interface DelegatedSignatureEnvelope extends PqcSignatureEnvelopeBase {
    readonly type: SignatureType.Delegated;
}

/** Native multi-PQC transaction signature; not emitted by delegated wallets. */
export interface MultiPqcSignatureEnvelope extends PqcSignatureEnvelopeBase {
    readonly type: SignatureType.MultiPqc;
}

export type SignatureEnvelope = DelegatedSignatureEnvelope | MultiPqcSignatureEnvelope;
