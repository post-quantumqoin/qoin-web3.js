import { ethAddressFromPubKey } from "@post-quantumqoin/js-address";
import { copyKeyReference } from "../crypto/key-reference.js";
import { getPqcAlgorithmInfo, QOIN_DEFAULT_PQC_ALGORITHM } from "../crypto/pqc-algorithm.js";
import { getBytes, hexlify, toUtf8Bytes } from "../utils/index.js";
import { zeroize } from "../utils/zeroize.js";
import { decodePqcPrivateKey, encodePqcPrivateKey } from "./pqc-private-key-codec.js";
import { PrivateKeyExportUnsupportedError } from "./wallet-errors.js";
export class PqcWallet {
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
        const expected = getPqcAlgorithmInfo(init.algorithm).publicKeyLength;
        if (init.keyPair.publicKey.length !== expected) {
            throw new TypeError(`invalid ${init.algorithm} public key length`);
        }
        this.cryptoProvider = init.cryptoProvider;
        this.algorithm = init.algorithm;
        this.networkId = init.networkId;
        this.source = init.source;
        this.publicKey = new Uint8Array(init.keyPair.publicKey);
        this.keyRef = copyKeyReference(init.keyPair.keyRef);
        this.address = ethAddressFromPubKey(this.publicKey).toString();
    }
    static async createRandom(options) {
        const algorithm = options.algorithm || QOIN_DEFAULT_PQC_ALGORITHM;
        const keyPair = await options.cryptoProvider.generateKeyPair({ algorithm, extractable: options.extractable });
        return new PqcWallet({ ...options, algorithm, source: "random", keyPair });
    }
    static async fromPrivateKey(privateKey, options) {
        let algorithm = options.algorithm || QOIN_DEFAULT_PQC_ALGORITHM;
        let bytes;
        let ownedBytes = null;
        if (typeof (privateKey) === "string" && privateKey.startsWith("qoin-pqc-private:")) {
            const decoded = decodePqcPrivateKey(privateKey);
            if (options.algorithm != null && options.algorithm !== decoded.algorithm) {
                throw new TypeError("private-key algorithm does not match requested algorithm");
            }
            algorithm = decoded.algorithm;
            bytes = decoded.privateKey;
            ownedBytes = bytes;
        }
        else {
            bytes = getBytes(privateKey, "privateKey");
            if (typeof (privateKey) === "string") {
                ownedBytes = bytes;
            }
            if (bytes.length !== getPqcAlgorithmInfo(algorithm).privateKeyLength) {
                throw new TypeError(`invalid ${algorithm} private key length`);
            }
        }
        const copy = new Uint8Array(bytes);
        try {
            const keyPair = await options.cryptoProvider.importPrivateKey({ algorithm, privateKey: copy, extractable: options.extractable });
            return new PqcWallet({ ...options, algorithm, source: "private-key", keyPair });
        }
        finally {
            zeroize(copy);
            zeroize(ownedBytes);
        }
    }
    async exportPrivateKey() {
        if (this.cryptoProvider.exportPrivateKey == null) {
            throw new PrivateKeyExportUnsupportedError();
        }
        const privateKey = await this.cryptoProvider.exportPrivateKey(this.keyRef);
        try {
            return encodePqcPrivateKey({ version: 1, algorithm: this.algorithm, privateKey });
        }
        finally {
            zeroize(privateKey);
        }
    }
    async signMessage(message) {
        const body = typeof (message) === "string" ? toUtf8Bytes(message) : getBytes(message);
        const context = toUtf8Bytes(`QOIN_SIGNED_MESSAGE_V1:${this.networkId}`);
        const signature = await this.cryptoProvider.sign({ keyRef: this.keyRef, algorithm: this.algorithm, message: body, context });
        return { version: 1, algorithm: this.algorithm, publicKey: hexlify(this.publicKey), signature: hexlify(signature) };
    }
    async verifyMessage(message, signature) {
        if (signature.algorithm !== this.algorithm || signature.publicKey.toLowerCase() !== hexlify(this.publicKey).toLowerCase()) {
            return false;
        }
        const body = typeof (message) === "string" ? toUtf8Bytes(message) : getBytes(message);
        return await this.cryptoProvider.verify({
            publicKey: this.publicKey, algorithm: this.algorithm, message: body,
            signature: getBytes(signature.signature), context: toUtf8Bytes(`QOIN_SIGNED_MESSAGE_V1:${this.networkId}`)
        });
    }
    toJSON() {
        const result = {
            version: 1, address: this.address, publicKey: hexlify(this.publicKey), algorithm: this.algorithm,
            source: this.source, networkId: this.networkId
        };
        if (this.keyRef.type === "react-native") {
            return { ...result, keyRef: { ...this.keyRef } };
        }
        return result;
    }
}
//# sourceMappingURL=pqc-wallet.js.map