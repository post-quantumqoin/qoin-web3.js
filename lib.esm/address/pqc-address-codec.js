import { createPqcCertPubkey, serializePqcCertPubkey } from "../crypto/pqc-certificate.js";
/**
 * Adapts js-address-style byte operations to the public-key codec used by wallets.
 * qoin-web3 owns PqcCertPubkey serialization; the backend only receives bytes.
 */
export function createPqcAddressCodec(backend) {
    return {
        fromPublicKey(options) {
            const certificateKey = createPqcCertPubkey(options.algorithm, options.publicKey);
            const serializedPublicKey = serializePqcCertPubkey(certificateKey);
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
//# sourceMappingURL=pqc-address-codec.js.map