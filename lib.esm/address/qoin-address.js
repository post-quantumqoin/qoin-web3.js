import { getPqcAlgorithmInfo } from "../crypto/pqc-algorithm.js";
export class QoinAddress {
    static fromPublicKey(options, codec) {
        const expected = getPqcAlgorithmInfo(options.algorithm).publicKeyLength;
        if (options.publicKey.length !== expected) {
            throw new TypeError(`invalid ${options.algorithm} public key length`);
        }
        if (!Number.isSafeInteger(options.networkId) || options.networkId < 0) {
            throw new TypeError("invalid networkId");
        }
        const address = codec.fromPublicKey({ ...options, publicKey: new Uint8Array(options.publicKey) });
        if (!codec.isValid(address, options.networkId)) {
            throw new TypeError("address codec returned an invalid address");
        }
        return address;
    }
    static isValid(address, codec, networkId) {
        return codec.isValid(address, networkId);
    }
}
//# sourceMappingURL=qoin-address.js.map