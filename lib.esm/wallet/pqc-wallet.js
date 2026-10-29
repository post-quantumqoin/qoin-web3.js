import { copyKeyReference } from "../crypto/key-reference.js";
import { getPqcDelegatedAddress } from "../crypto/pqc-address.js";
import { getPqcAlgorithmInfo, QOIN_DEFAULT_PQC_ALGORITHM } from "../crypto/pqc-algorithm.js";
import { copyPqcCertificate, createPqcCertificate, isSamePqcCertificate } from "../crypto/pqc-certificate.js";
import { getPqcAlgorithmSignatureType, SignatureType } from "../crypto/pqc-signature-types.js";
import { getBytes, hexlify, toUtf8Bytes } from "../utils/index.js";
import { zeroize } from "../utils/zeroize.js";
import { signPqcTransaction } from "./pqc-transaction-signing.js";
import { PqcWalletSigner } from "./pqc-wallet-signer.js";
import { decodePqcPrivateKey, encodePqcPrivateKey } from "./pqc-private-key-codec.js";
import { PrivateKeyExportUnsupportedError } from "./wallet-errors.js";
export class PqcWallet {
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
        const expected = getPqcAlgorithmInfo(init.algorithm).publicKeyLength;
        if (init.keyPair.publicKey.length !== expected) {
            throw new TypeError(`invalid ${init.algorithm} public key length`);
        }
        this.cryptoProvider = init.cryptoProvider;
        this.algorithm = init.algorithm;
        this.networkId = init.networkId;
        this.source = init.source;
        this.extractable = init.extractable === true;
        this.#publicKey = new Uint8Array(init.keyPair.publicKey);
        this.#keyRef = copyKeyReference(init.keyPair.keyRef);
        this.#certificate = createPqcCertificate([{
                algorithm: this.algorithm,
                publicKey: this.#publicKey,
                keyRef: this.#keyRef
            }]);
        this.address = getPqcDelegatedAddress(this.#certificate.publicKeys[0]);
    }
    get publicKey() { return new Uint8Array(this.#publicKey); }
    get keyRef() { return copyKeyReference(this.#keyRef); }
    get certificate() { return copyPqcCertificate(this.#certificate); }
    get destroyed() { return this.#destroyed; }
    #assertActive() {
        if (this.#destroyed) {
            throw new Error("PQC wallet has been destroyed");
        }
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
        this.#assertActive();
        if (this.cryptoProvider.exportPrivateKey == null) {
            throw new PrivateKeyExportUnsupportedError();
        }
        const privateKey = await this.cryptoProvider.exportPrivateKey(this.#keyRef);
        try {
            return encodePqcPrivateKey({ version: 1, algorithm: this.algorithm, privateKey });
        }
        finally {
            zeroize(privateKey);
        }
    }
    /** Internal algorithm-level operation used to assemble an outer envelope. */
    async signAlgorithmMessage(message) {
        this.#assertActive();
        const body = typeof (message) === "string" ? toUtf8Bytes(message) : getBytes(message);
        const signature = await this.cryptoProvider.sign({
            keyRef: this.#keyRef,
            algorithm: this.algorithm,
            message: body
        });
        return {
            type: getPqcAlgorithmSignatureType(this.algorithm),
            data: new Uint8Array(signature)
        };
    }
    async verifyAlgorithmMessage(message, signature) {
        this.#assertActive();
        if (signature.type !== getPqcAlgorithmSignatureType(this.algorithm)) {
            return false;
        }
        const body = typeof (message) === "string" ? toUtf8Bytes(message) : getBytes(message);
        return await this.cryptoProvider.verify({
            publicKey: this.#publicKey, algorithm: this.algorithm, message: body,
            signature: signature.data
        });
    }
    /** Returns the complete core-types compatible delegated signature body. */
    async signMessageEnvelope(message) {
        return {
            type: SignatureType.Delegated,
            data: new Uint8Array(),
            pqcSignatures: [await this.signAlgorithmMessage(message)],
            pqcCert: this.certificate
        };
    }
    async signTransaction(tx) {
        return await signPqcTransaction(this, tx);
    }
    connect(provider) {
        return new PqcWalletSigner(this, provider);
    }
    async verifyMessageEnvelope(message, signature) {
        this.#assertActive();
        if (signature.type !== SignatureType.Delegated || signature.data.length !== 0) {
            return false;
        }
        if (signature.pqcSignatures.length !== 1 || !isSamePqcCertificate(signature.pqcCert, this.#certificate)) {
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
                zeroize(this.#keyRef.privateKey);
            }
            zeroize(this.#publicKey);
        }
    }
    toJSON() {
        const result = {
            version: 1, address: this.address, publicKey: hexlify(this.#publicKey), algorithm: this.algorithm,
            source: this.source, networkId: this.networkId
        };
        if (this.#keyRef.type === "react-native") {
            return { ...result, keyRef: { ...this.#keyRef } };
        }
        return result;
    }
}
//# sourceMappingURL=pqc-wallet.js.map