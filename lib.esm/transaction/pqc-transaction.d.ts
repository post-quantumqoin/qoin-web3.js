import type { TransactionRequest } from "../providers/provider.js";
import type { SignatureEnvelope } from "../crypto/pqc-signature-types.js";
export interface PqcTransactionContext {
    readonly address: string;
    readonly chainId: bigint;
}
/** Encodes the exact unsigned bytes signed by qoin-shor delegated accounts. */
export declare function encodeUnsignedPqcTransaction(tx: TransactionRequest, context: PqcTransactionContext): string;
export declare function getPqcTransactionSigningBytes(tx: TransactionRequest, context: PqcTransactionContext): Uint8Array;
/** Combines populated transaction fields with an already-created PQC signature envelope. */
export declare function encodeSignedPqcTransaction(tx: TransactionRequest, signature: SignatureEnvelope, context: PqcTransactionContext): string;
//# sourceMappingURL=pqc-transaction.d.ts.map