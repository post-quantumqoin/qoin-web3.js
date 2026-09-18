"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PqcWallet = void 0;
const js_address_1 = require("@post-quantumqoin/js-address");
const key_reference_js_1 = require("../crypto/key-reference.js");
const pqc_algorithm_js_1 = require("../crypto/pqc-algorithm.js");
const index_js_1 = require("../utils/index.js");
const zeroize_js_1 = require("../utils/zeroize.js");
const pqc_private_key_codec_js_1 = require("./pqc-private-key-codec.js");
const wallet_errors_js_1 = require("./wallet-errors.js");
class PqcWallet {
    keyType = "pqc";
    walletMode = "single";
    address;
    publicKey;
    algorithm;
    keyRef;
    networkId;
    source;
    cryptoProvider;
    constructor(init) {
        const expected = (0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(init.algorithm).publicKeyLength;
        if (init.keyPair.publicKey.length !== expected) {
            throw new TypeError(`invalid ${init.algorithm} public key length`);
        }
        this.cryptoProvider = init.cryptoProvider;
        this.algorithm = init.algorithm;
        this.networkId = init.networkId;
        this.source = init.source;
        this.publicKey = new Uint8Array(init.keyPair.publicKey);
        this.keyRef = (0, key_reference_js_1.copyKeyReference)(init.keyPair.keyRef);
        this.address = (0, js_address_1.ethAddressFromPubKey)(this.publicKey).toString();
    }
    static async createRandom(options) {
        const algorithm = options.algorithm || pqc_algorithm_js_1.QOIN_DEFAULT_PQC_ALGORITHM;
        const keyPair = await options.cryptoProvider.generateKeyPair({ algorithm, extractable: options.extractable });
        return new PqcWallet({ ...options, algorithm, source: "random", keyPair });
    }
    static async fromPrivateKey(privateKey, options) {
        let algorithm = options.algorithm || pqc_algorithm_js_1.QOIN_DEFAULT_PQC_ALGORITHM;
        let bytes;
        let ownedBytes = null;
        if (typeof (privateKey) === "string" && privateKey.startsWith("qoin-pqc-private:")) {
            const decoded = (0, pqc_private_key_codec_js_1.decodePqcPrivateKey)(privateKey);
            if (options.algorithm != null && options.algorithm !== decoded.algorithm) {
                throw new TypeError("private-key algorithm does not match requested algorithm");
            }
            algorithm = decoded.algorithm;
            bytes = decoded.privateKey;
            ownedBytes = bytes;
        }
        else {
            bytes = (0, index_js_1.getBytes)(privateKey, "privateKey");
            if (typeof (privateKey) === "string") {
                ownedBytes = bytes;
            }
            if (bytes.length !== (0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(algorithm).privateKeyLength) {
                throw new TypeError(`invalid ${algorithm} private key length`);
            }
        }
        const copy = new Uint8Array(bytes);
        try {
            const keyPair = await options.cryptoProvider.importPrivateKey({ algorithm, privateKey: copy, extractable: options.extractable });
            return new PqcWallet({ ...options, algorithm, source: "private-key", keyPair });
        }
        finally {
            (0, zeroize_js_1.zeroize)(copy);
            (0, zeroize_js_1.zeroize)(ownedBytes);
        }
    }
    async exportPrivateKey() {
        if (this.cryptoProvider.exportPrivateKey == null) {
            throw new wallet_errors_js_1.PrivateKeyExportUnsupportedError();
        }
        const privateKey = await this.cryptoProvider.exportPrivateKey(this.keyRef);
        try {
            return (0, pqc_private_key_codec_js_1.encodePqcPrivateKey)({ version: 1, algorithm: this.algorithm, privateKey });
        }
        finally {
            (0, zeroize_js_1.zeroize)(privateKey);
        }
    }
    async signMessage(message) {
        const body = typeof (message) === "string" ? (0, index_js_1.toUtf8Bytes)(message) : (0, index_js_1.getBytes)(message);
        const context = (0, index_js_1.toUtf8Bytes)(`QOIN_SIGNED_MESSAGE_V1:${this.networkId}`);
        const signature = await this.cryptoProvider.sign({ keyRef: this.keyRef, algorithm: this.algorithm, message: body, context });
        return { version: 1, algorithm: this.algorithm, publicKey: (0, index_js_1.hexlify)(this.publicKey), signature: (0, index_js_1.hexlify)(signature) };
    }
    async verifyMessage(message, signature) {
        if (signature.algorithm !== this.algorithm || signature.publicKey.toLowerCase() !== (0, index_js_1.hexlify)(this.publicKey).toLowerCase()) {
            return false;
        }
        const body = typeof (message) === "string" ? (0, index_js_1.toUtf8Bytes)(message) : (0, index_js_1.getBytes)(message);
        return await this.cryptoProvider.verify({
            publicKey: this.publicKey, algorithm: this.algorithm, message: body,
            signature: (0, index_js_1.getBytes)(signature.signature), context: (0, index_js_1.toUtf8Bytes)(`QOIN_SIGNED_MESSAGE_V1:${this.networkId}`)
        });
    }
    toJSON() {
        const result = {
            version: 1, address: this.address, publicKey: (0, index_js_1.hexlify)(this.publicKey), algorithm: this.algorithm,
            source: this.source, networkId: this.networkId
        };
        if (this.keyRef.type === "react-native") {
            return { ...result, keyRef: { ...this.keyRef } };
        }
        return result;
    }
}
exports.PqcWallet = PqcWallet;
//# sourceMappingURL=pqc-wallet.js.map