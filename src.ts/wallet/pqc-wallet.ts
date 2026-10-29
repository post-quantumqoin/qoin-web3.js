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

import type { PqcKeyPairResult, PqcCryptoProvider } from "../crypto/pqc-crypto-provider.js";
import type { PqcKeyReference } from "../crypto/key-reference.js";
import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
import type { PQCCert } from "../crypto/pqc-certificate.js";
import type { DelegatedSignatureEnvelope, PqcAlgorithmSignature, SignatureEnvelope } from "../crypto/pqc-signature-types.js";
import type { BytesLike } from "../utils/index.js";
import type { JsonRpcApiProvider } from "../providers/provider-jsonrpc.js";
import type { TransactionRequest } from "../providers/provider.js";
import type { PqcWalletData, PqcWalletSource } from "./wallet-data.js";
import type { PqcAccount } from "./pqc-account.js";

export interface PqcWalletOptions {
    readonly cryptoProvider: PqcCryptoProvider;
    readonly networkId: number;
    readonly algorithm?: PqcAlgorithm;
    readonly extractable?: boolean;
}

export interface PqcWalletInit {
    readonly cryptoProvider: PqcCryptoProvider;
    readonly networkId: number;
    readonly algorithm: PqcAlgorithm;
    readonly source: PqcWalletSource;
    readonly keyPair: PqcKeyPairResult;
    readonly extractable?: boolean;
}

export class PqcWallet implements PqcAccount {
    readonly keyType = "pqc" as const;
    readonly walletMode = "single" as const;
    readonly accountType = "delegated" as const;
    readonly address: string;
    readonly algorithm: PqcAlgorithm;
    readonly networkId: number;
    readonly source: PqcWalletSource;
    readonly extractable: boolean;
    protected readonly cryptoProvider: PqcCryptoProvider;
    readonly #publicKey: Uint8Array;
    readonly #keyRef: PqcKeyReference;
    readonly #certificate: PQCCert;
    #destroyed = false;

    protected constructor(init: PqcWalletInit) {
        const expected = getPqcAlgorithmInfo(init.algorithm).publicKeyLength;
        if (init.keyPair.publicKey.length !== expected) { throw new TypeError(`invalid ${ init.algorithm } public key length`); }
        this.cryptoProvider = init.cryptoProvider;
        this.algorithm = init.algorithm;
        this.networkId = init.networkId;
        this.source = init.source;
        this.extractable = init.extractable === true;
        this.#publicKey = new Uint8Array(init.keyPair.publicKey);
        this.#keyRef = copyKeyReference(init.keyPair.keyRef);
        this.#certificate = createPqcCertificate([ {
            algorithm: this.algorithm,
            publicKey: this.#publicKey,
            keyRef: this.#keyRef
        } ]);
        this.address = getPqcDelegatedAddress(this.#certificate.publicKeys[0]);
    }

    get publicKey(): Uint8Array { return new Uint8Array(this.#publicKey); }
    get keyRef(): PqcKeyReference { return copyKeyReference(this.#keyRef); }
    get certificate(): PQCCert { return copyPqcCertificate(this.#certificate); }
    get destroyed(): boolean { return this.#destroyed; }

    #assertActive(): void {
        if (this.#destroyed) { throw new Error("PQC wallet has been destroyed"); }
    }

    static async createRandom(options: PqcWalletOptions): Promise<PqcWallet> {
        const algorithm = options.algorithm || QOIN_DEFAULT_PQC_ALGORITHM;
        const keyPair = await options.cryptoProvider.generateKeyPair({ algorithm, extractable: options.extractable });
        return new PqcWallet({ ...options, algorithm, source: "random", keyPair });
    }

    static async fromPrivateKey(privateKey: string | BytesLike, options: PqcWalletOptions): Promise<PqcWallet> {
        let algorithm = options.algorithm || QOIN_DEFAULT_PQC_ALGORITHM;
        let bytes: Uint8Array;
        let ownedBytes: Uint8Array | null = null;
        if (typeof(privateKey) === "string" && privateKey.startsWith("qoin-pqc-private:")) {
            const decoded = decodePqcPrivateKey(privateKey);
            if (options.algorithm != null && options.algorithm !== decoded.algorithm) { throw new TypeError("private-key algorithm does not match requested algorithm"); }
            algorithm = decoded.algorithm;
            bytes = decoded.privateKey;
            ownedBytes = bytes;
        } else {
            bytes = getBytes(privateKey, "privateKey");
            if (typeof(privateKey) === "string") { ownedBytes = bytes; }
            if (bytes.length !== getPqcAlgorithmInfo(algorithm).privateKeyLength) { throw new TypeError(`invalid ${ algorithm } private key length`); }
        }
        const copy = new Uint8Array(bytes);
        try {
            const keyPair = await options.cryptoProvider.importPrivateKey({ algorithm, privateKey: copy, extractable: options.extractable });
            return new PqcWallet({ ...options, algorithm, source: "private-key", keyPair });
        } finally { zeroize(copy); zeroize(ownedBytes); }
    }

    async exportPrivateKey(): Promise<string> {
        this.#assertActive();
        if (this.cryptoProvider.exportPrivateKey == null) { throw new PrivateKeyExportUnsupportedError(); }
        const privateKey = await this.cryptoProvider.exportPrivateKey(this.#keyRef);
        try { return encodePqcPrivateKey({ version: 1, algorithm: this.algorithm, privateKey }); }
        finally { zeroize(privateKey); }
    }

    /** Internal algorithm-level operation used to assemble an outer envelope. */
    async signAlgorithmMessage(message: string | BytesLike): Promise<PqcAlgorithmSignature> {
        this.#assertActive();
        const body = typeof(message) === "string" ? toUtf8Bytes(message): getBytes(message);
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

    async verifyAlgorithmMessage(message: string | BytesLike, signature: PqcAlgorithmSignature): Promise<boolean> {
        this.#assertActive();
        if (signature.type !== getPqcAlgorithmSignatureType(this.algorithm)) { return false; }
        const body = typeof(message) === "string" ? toUtf8Bytes(message): getBytes(message);
        return await this.cryptoProvider.verify({
            publicKey: this.#publicKey, algorithm: this.algorithm, message: body,
            signature: signature.data
        });
    }

    /** Returns the complete core-types compatible delegated signature body. */
    async signMessageEnvelope(message: string | BytesLike): Promise<DelegatedSignatureEnvelope> {
        return {
            type: SignatureType.Delegated,
            data: new Uint8Array(),
            pqcSignatures: [ await this.signAlgorithmMessage(message) ],
            pqcCert: this.certificate
        };
    }

    async signTransaction(tx: TransactionRequest): Promise<string> {
        return await signPqcTransaction(this, tx);
    }

    connect(provider: JsonRpcApiProvider): PqcWalletSigner {
        return new PqcWalletSigner(this, provider);
    }

    async verifyMessageEnvelope(message: string | BytesLike, signature: SignatureEnvelope): Promise<boolean> {
        this.#assertActive();
        if (signature.type !== SignatureType.Delegated || signature.data.length !== 0) { return false; }
        if (signature.pqcSignatures.length !== 1 || !isSamePqcCertificate(signature.pqcCert, this.#certificate)) { return false; }
        return await this.verifyAlgorithmMessage(message, signature.pqcSignatures[0]);
    }

    async destroy(): Promise<void> {
        if (this.#destroyed) { return; }
        this.#destroyed = true;
        try {
            if (this.cryptoProvider.deleteKey != null) { await this.cryptoProvider.deleteKey(this.#keyRef); }
        } finally {
            if (this.#keyRef.type === "memory") { zeroize(this.#keyRef.privateKey); }
            zeroize(this.#publicKey);
        }
    }

    toJSON(): PqcWalletData {
        const result: PqcWalletData = {
            version: 1, address: this.address, publicKey: hexlify(this.#publicKey), algorithm: this.algorithm,
            source: this.source, networkId: this.networkId
        };
        if (this.#keyRef.type === "react-native") { return { ...result, keyRef: { ...this.#keyRef } }; }
        return result;
    }
}
