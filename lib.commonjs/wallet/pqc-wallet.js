"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PqcWallet = void 0;
const key_reference_js_1 = require("../crypto/key-reference.js");
const pqc_address_js_1 = require("../crypto/pqc-address.js");
const pqc_algorithm_js_1 = require("../crypto/pqc-algorithm.js");
const pqc_certificate_js_1 = require("../crypto/pqc-certificate.js");
const pqc_signature_types_js_1 = require("../crypto/pqc-signature-types.js");
const index_js_1 = require("../utils/index.js");
const zeroize_js_1 = require("../utils/zeroize.js");
const pqc_transaction_signing_js_1 = require("./pqc-transaction-signing.js");
const pqc_wallet_signer_js_1 = require("./pqc-wallet-signer.js");
const pqc_private_key_codec_js_1 = require("./pqc-private-key-codec.js");
const wallet_errors_js_1 = require("./wallet-errors.js");
class PqcWallet {
    keyType = "pqc";
    walletMode = "single";
    accountType = "delegated";
    address;
    algorithm;
    networkId;
    source;
    extractable;
    cryptoProvider;
    #publicKey;
    #keyRef;
    #certificate;
    #destroyed = false;
    constructor(init) {
        const expected = (0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(init.algorithm).publicKeyLength;
        if (init.keyPair.publicKey.length !== expected) {
            throw new TypeError(`invalid ${init.algorithm} public key length`);
        }
        this.cryptoProvider = init.cryptoProvider;
        this.algorithm = init.algorithm;
        this.networkId = init.networkId;
        this.source = init.source;
        this.extractable = init.extractable === true;
        this.#publicKey = new Uint8Array(init.keyPair.publicKey);
        this.#keyRef = (0, key_reference_js_1.copyKeyReference)(init.keyPair.keyRef);
        this.#certificate = (0, pqc_certificate_js_1.createPqcCertificate)([{
                algorithm: this.algorithm,
                publicKey: this.#publicKey,
                keyRef: this.#keyRef
            }]);
        this.address = (0, pqc_address_js_1.getPqcDelegatedAddress)(this.#certificate.publicKeys[0]);
    }
    get publicKey() { return new Uint8Array(this.#publicKey); }
    get keyRef() { return (0, key_reference_js_1.copyKeyReference)(this.#keyRef); }
    get certificate() { return (0, pqc_certificate_js_1.copyPqcCertificate)(this.#certificate); }
    get destroyed() { return this.#destroyed; }
    #assertActive() {
        if (this.#destroyed) {
            throw new Error("PQC wallet has been destroyed");
        }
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
        this.#assertActive();
        if (this.cryptoProvider.exportPrivateKey == null) {
            throw new wallet_errors_js_1.PrivateKeyExportUnsupportedError();
        }
        const privateKey = await this.cryptoProvider.exportPrivateKey(this.#keyRef);
        try {
            return (0, pqc_private_key_codec_js_1.encodePqcPrivateKey)({ version: 1, algorithm: this.algorithm, privateKey });
        }
        finally {
            (0, zeroize_js_1.zeroize)(privateKey);
        }
    }
    /** Internal algorithm-level operation used to assemble an outer envelope. */
    async signAlgorithmMessage(message) {
        this.#assertActive();
        const body = typeof (message) === "string" ? (0, index_js_1.toUtf8Bytes)(message) : (0, index_js_1.getBytes)(message);
        const signature = await this.cryptoProvider.sign({
            keyRef: this.#keyRef,
            algorithm: this.algorithm,
            message: body
        });
        return {
            type: (0, pqc_signature_types_js_1.getPqcAlgorithmSignatureType)(this.algorithm),
            data: new Uint8Array(signature)
        };
    }
    async verifyAlgorithmMessage(message, signature) {
        this.#assertActive();
        if (signature.type !== (0, pqc_signature_types_js_1.getPqcAlgorithmSignatureType)(this.algorithm)) {
            return false;
        }
        const body = typeof (message) === "string" ? (0, index_js_1.toUtf8Bytes)(message) : (0, index_js_1.getBytes)(message);
        return await this.cryptoProvider.verify({
            publicKey: this.#publicKey, algorithm: this.algorithm, message: body,
            signature: signature.data
        });
    }
    /** Returns the complete core-types compatible delegated signature body. */
    async signMessageEnvelope(message) {
        return {
            type: pqc_signature_types_js_1.SignatureType.Delegated,
            data: new Uint8Array(),
            pqcSignatures: [await this.signAlgorithmMessage(message)],
            pqcCert: this.certificate
        };
    }
    async signTransaction(tx) {
        return await (0, pqc_transaction_signing_js_1.signPqcTransaction)(this, tx);
    }
    connect(provider) {
        return new pqc_wallet_signer_js_1.PqcWalletSigner(this, provider);
    }
    async verifyMessageEnvelope(message, signature) {
        this.#assertActive();
        if (signature.type !== pqc_signature_types_js_1.SignatureType.Delegated || signature.data.length !== 0) {
            return false;
        }
        if (signature.pqcSignatures.length !== 1 || !(0, pqc_certificate_js_1.isSamePqcCertificate)(signature.pqcCert, this.#certificate)) {
            return false;
        }
        return await this.verifyAlgorithmMessage(message, signature.pqcSignatures[0]);
    }
    async destroy() {
        if (this.#destroyed) {
            return;
        }
        this.#destroyed = true;
        try {
            if (this.cryptoProvider.deleteKey != null) {
                await this.cryptoProvider.deleteKey(this.#keyRef);
            }
        }
        finally {
            if (this.#keyRef.type === "memory") {
                (0, zeroize_js_1.zeroize)(this.#keyRef.privateKey);
            }
            (0, zeroize_js_1.zeroize)(this.#publicKey);
        }
    }
    toJSON() {
        const result = {
            version: 1, address: this.address, publicKey: (0, index_js_1.hexlify)(this.#publicKey), algorithm: this.algorithm,
            source: this.source, networkId: this.networkId
        };
        if (this.#keyRef.type === "react-native") {
            return { ...result, keyRef: { ...this.#keyRef } };
        }
        return result;
    }
}
exports.PqcWallet = PqcWallet;
//# sourceMappingURL=pqc-wallet.js.map