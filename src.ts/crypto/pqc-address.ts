import { ethAddressFromPubKey } from "@post-quantumqoin/js-address";

import { serializePqcCertPubkey } from "./pqc-certificate.js";

import type { PqcCertPubkey } from "./pqc-certificate.js";

/**
 * Derives the Ethereum-compatible address from the exact bytes hashed by
 * qoin-shor: PqcCertPubkey.MarshalCBOR(), not the raw algorithm public key.
 */
export function getPqcDelegatedAddress(publicKey: PqcCertPubkey): string {
    return ethAddressFromPubKey(serializePqcCertPubkey(publicKey)).toString();
}
