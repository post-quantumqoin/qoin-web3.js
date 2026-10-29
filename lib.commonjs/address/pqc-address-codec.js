"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPqcAddressCodec = void 0;
const pqc_certificate_js_1 = require("../crypto/pqc-certificate.js");
/**
 * Adapts js-address-style byte operations to the public-key codec used by wallets.
 * qoin-web3 owns PqcCertPubkey serialization; the backend only receives bytes.
 */
function createPqcAddressCodec(backend) {
    return {
        fromPublicKey(options) {
            const certificateKey = (0, pqc_certificate_js_1.createPqcCertPubkey)(options.algorithm, options.publicKey);
            const serializedPublicKey = (0, pqc_certificate_js_1.serializePqcCertPubkey)(certificateKey);
            return backend.fromSerializedPublicKey({
                serializedPublicKey: new Uint8Array(serializedPublicKey),
                networkId: options.networkId
            });
        },
        isValid(address, networkId) {
            return backend.isValid(address, networkId);
        }
    };
}
exports.createPqcAddressCodec = createPqcAddressCodec;
//# sourceMappingURL=pqc-address-codec.js.map