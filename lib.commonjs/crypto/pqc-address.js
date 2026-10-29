"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPqcDelegatedAddress = void 0;
const js_address_1 = require("@post-quantumqoin/js-address");
const pqc_certificate_js_1 = require("./pqc-certificate.js");
/**
 * Derives the Ethereum-compatible address from the exact bytes hashed by
 * qoin-shor: PqcCertPubkey.MarshalCBOR(), not the raw algorithm public key.
 */
function getPqcDelegatedAddress(publicKey) {
    return (0, js_address_1.ethAddressFromPubKey)((0, pqc_certificate_js_1.serializePqcCertPubkey)(publicKey)).toString();
}
exports.getPqcDelegatedAddress = getPqcDelegatedAddress;
//# sourceMappingURL=pqc-address.js.map