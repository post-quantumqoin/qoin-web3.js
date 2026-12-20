import type { PQCCert } from "./pqc-certificate.js";
import type { PqcAlgorithm } from "./pqc-algorithm.js";
/**
 * Signature type identifiers defined by core-types SigType.
 */
export declare enum SignatureType {
    Secp256k1 = 1,
    BLS = 2,
    Delegated = 3,
    MultiPqc = 4,
    Falcon512 = 5,
    Falcon1024 = 6,
    Dilithium3 = 7,
    Dilithium5 = 8
}
export type PqcAlgorithmSignatureType = SignatureType.Falcon512 | SignatureType.Falcon1024 | SignatureType.Dilithium3 | SignatureType.Dilithium5;
export declare function getPqcAlgorithmSignatureType(algorithm: PqcAlgorithm): PqcAlgorithmSignatureType;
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
export {};
//# sourceMappingURL=pqc-signature-types.d.ts.map