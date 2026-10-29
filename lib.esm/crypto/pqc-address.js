import { ethAddressFromPubKey } from "@post-quantumqoin/js-address";
import { serializePqcCertPubkey } from "./pqc-certificate.js";
/**
 * Derives the Ethereum-compatible address from the exact bytes hashed by
 * qoin-shor: PqcCertPubkey.MarshalCBOR(), not the raw algorithm public key.
 */
export function getPqcDelegatedAddress(publicKey) {
    return ethAddressFromPubKey(serializePqcCertPubkey(publicKey)).toString();
}
//# sourceMappingURL=pqc-address.js.map