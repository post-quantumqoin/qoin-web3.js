"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QoinAddress = void 0;
const pqc_algorithm_js_1 = require("../crypto/pqc-algorithm.js");
class QoinAddress {
    static fromPublicKey(options, codec) {
        const expected = (0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(options.algorithm).publicKeyLength;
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
exports.QoinAddress = QoinAddress;
//# sourceMappingURL=qoin-address.js.map