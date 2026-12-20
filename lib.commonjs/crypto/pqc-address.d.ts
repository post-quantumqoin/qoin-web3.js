import type { PqcCertPubkey } from "./pqc-certificate.js";
/**
 * Derives the Ethereum-compatible address from the exact bytes hashed by
 * qoin-shor: PqcCertPubkey.MarshalCBOR(), not the raw algorithm public key.
 */
export declare function getPqcDelegatedAddress(publicKey: PqcCertPubkey): string;
//# sourceMappingURL=pqc-address.d.ts.map