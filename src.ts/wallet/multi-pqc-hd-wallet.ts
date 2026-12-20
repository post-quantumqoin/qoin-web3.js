import { getPqcDelegatedAddress } from "../crypto/pqc-address.js";
import {
    comparePqcAlgorithms, copyPqcCertificate, createPqcCertificate, getPqcCertificateHash,
    isSamePqcCertificate, sortPqcAlgorithms
} from "../crypto/pqc-certificate.js";
import { SignatureType } from "../crypto/pqc-signature-types.js";
import { hexlify } from "../utils/index.js";
import { zeroize } from "../utils/zeroize.js";
import { signPqcTransaction } from "./pqc-transaction-signing.js";
import { wordlists } from "../wordlists/index.js";
import { Mnemonic } from "./mnemonic.js";
import { getMnemonicEntropyLength } from "./mnemonic-entropy.js";
import { decryptPqcKeystore, encryptPqcKeystore } from "./pqc-json-keystore.js";
import { PqcHDWallet } from "./pqc-hd-wallet.js";
import { PqcWalletSigner } from "./pqc-wallet-signer.js";

import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
import type { PQCCert } from "../crypto/pqc-certificate.js";
import type { PqcAlgorithmSignature, SignatureEnvelope } from "../crypto/pqc-signature-types.js";
import type { BytesLike } from "../utils/index.js";
import type { JsonRpcApiProvider } from "../providers/provider-jsonrpc.js";
import type { TransactionRequest } from "../providers/provider.js";
import type { PqcHDWalletOptions } from "./pqc-hd-wallet.js";
import type { MultiPqcHDWalletBackupPayload, PqcEncryptedWalletRestoreOptions, PqcEncryptOptions } from "./pqc-json-keystore-types.js";
import type { PqcAccount, PqcAccountType } from "./pqc-account.js";

export interface MultiPqcHDWalletOptions extends Omit<PqcHDWalletOptions, "algorithm"> {
    readonly algorithms: readonly PqcAlgorithm[];
    readonly accountType?: PqcAccountType;
}

export interface CreateMultiPqcHDWalletOptions extends MultiPqcHDWalletOptions {
    readonly words?: 12 | 24;
}

function normalizeAlgorithms(algorithms: readonly PqcAlgorithm[]): readonly PqcAlgorithm[] {
    if (algorithms.length < 2) { throw new TypeError("multi PQC wallet requires at least two algorithms"); }
    if (new Set(algorithms).size !== algorithms.length) { throw new TypeError("multi PQC wallet algorithms must be unique"); }
    return sortPqcAlgorithms(algorithms);
}

function normalizeAccountType(accountType?: PqcAccountType): PqcAccountType {
    if (accountType == null) { return "delegated"; }
    if (accountType !== "delegated" && accountType !== "multi-pqc") {
        throw new TypeError(`unsupported PQC account type: ${ accountType }`);
    }
    return accountType;
}

export class MultiPqcHDWallet implements PqcAccount {
    readonly keyType = "pqc" as const;
    readonly walletMode = "multi" as const;
    readonly accountType: PqcAccountType;
    readonly mnemonic: Mnemonic;
    readonly path: string;
    readonly networkId: number;
    readonly algorithms: readonly PqcAlgorithm[];
    /** The canonical first algorithm whose public key defines address. */
    readonly addressAlgorithm: PqcAlgorithm;
    readonly address: string;
    /** Certificate keys use the exact same canonical order as algorithms. */
    readonly wallets: ReadonlyMap<PqcAlgorithm, PqcHDWallet>;
    readonly derivationVersion: number;
    readonly #certificate: PQCCert;
    #destroyed = false;

    private constructor(wallets: ReadonlyArray<PqcHDWallet>, accountType: PqcAccountType = "delegated") {
        if (wallets.length === 0) { throw new TypeError("at least one PQC algorithm is required"); }

        const canonicalWallets = [ ...wallets ].sort((left, right) => comparePqcAlgorithms(left.algorithm, right.algorithm));
        const first = canonicalWallets[0];
        this.mnemonic = first.mnemonic;
        this.path = first.path;
        this.networkId = first.networkId;
        this.derivationVersion = first.derivationVersion;
        this.accountType = normalizeAccountType(accountType);
        this.algorithms = canonicalWallets.map((wallet) => wallet.algorithm);
        this.addressAlgorithm = first.algorithm;

        const result = new Map<PqcAlgorithm, PqcHDWallet>();
        for (const wallet of canonicalWallets) {
            if (wallet.mnemonic.phrase !== this.mnemonic.phrase) { throw new TypeError("wallet mnemonics do not match"); }
            if (wallet.path !== this.path) { throw new TypeError("wallet paths do not match"); }
            if (wallet.networkId !== this.networkId) { throw new TypeError("wallet network ids do not match"); }
            if (wallet.derivationVersion !== this.derivationVersion) { throw new TypeError("wallet derivation versions do not match"); }
            result.set(wallet.algorithm, wallet);
        }
        this.wallets = result;
        this.#certificate = createPqcCertificate(canonicalWallets.map((wallet) => ({
            algorithm: wallet.algorithm,
            publicKey: wallet.publicKey,
            keyRef: wallet.keyRef
        })));
        const addressPublicKey = this.#certificate.publicKeys[0];
        if (addressPublicKey == null) { throw new TypeError("PQC certificate has no public keys"); }
        this.address = getPqcDelegatedAddress(addressPublicKey);
    }

    get certificate(): PQCCert { return copyPqcCertificate(this.#certificate); }
    get destroyed(): boolean { return this.#destroyed; }

    #assertActive(): void {
        if (this.#destroyed) { throw new Error("multi PQC wallet has been destroyed"); }
    }

    get addressWallet(): PqcHDWallet {
        const wallet = this.wallets.get(this.addressAlgorithm);
        if (wallet == null) { throw new TypeError("address wallet is unavailable"); }
        return wallet;
    }

    get addresses(): ReadonlyMap<PqcAlgorithm, string> {
        const result = new Map<PqcAlgorithm, string>();
        for (const wallet of this.wallets.values()) { result.set(wallet.algorithm, wallet.address); }
        return result;
    }

    getWallet(algorithm: PqcAlgorithm): PqcHDWallet {
        const wallet = this.wallets.get(algorithm);
        if (wallet == null) { throw new TypeError(`wallet not available for algorithm: ${ algorithm }`); }
        return wallet;
    }

    static async createRandom(options: CreateMultiPqcHDWalletOptions): Promise<MultiPqcHDWallet> {
        const words = options.words == null ? 24 : options.words;
        if (words !== 12 && words !== 24) { throw new TypeError("words must be 12 or 24"); }
        const entropy = await options.cryptoProvider.randomBytes(getMnemonicEntropyLength(words));
        try {
            const mnemonic = Mnemonic.fromEntropy(entropy, options.passphrase || "", options.wordlist);
            return await MultiPqcHDWallet.fromMnemonic(mnemonic, options);
        } finally { zeroize(entropy); }
    }

    static async fromPhrase(phrase: string, options: MultiPqcHDWalletOptions): Promise<MultiPqcHDWallet> {
        const mnemonic = Mnemonic.fromPhrase(phrase, options.passphrase || "", options.wordlist);
        return await MultiPqcHDWallet.fromMnemonic(mnemonic, options);
    }

    static async fromMnemonic(mnemonic: Mnemonic, options: MultiPqcHDWalletOptions): Promise<MultiPqcHDWallet> {
        const algorithms = normalizeAlgorithms(options.algorithms);
        const wallets: Array<PqcHDWallet> = [ ];
        for (const algorithm of algorithms) {
            wallets.push(await PqcHDWallet.fromMnemonic(mnemonic, { ...options, algorithm }));
        }
        return new MultiPqcHDWallet(wallets, normalizeAccountType(options.accountType));
    }

    async encrypt(password: string | Uint8Array, options: PqcEncryptOptions = {}): Promise<string> {
        const passphraseRequired = this.mnemonic.password.length > 0;
        const passphraseIncluded = passphraseRequired && options.includeMnemonicPassphrase === true;
        const expectedAddresses: Partial<Record<PqcAlgorithm, string>> = {};
        for (const algorithm of this.algorithms) { expectedAddresses[algorithm] = this.getWallet(algorithm).address; }
        const payload: MultiPqcHDWalletBackupPayload = {
            version: 2,
            walletMode: "multi",
            mnemonicEntropy: this.mnemonic.entropy,
            mnemonicLocale: this.mnemonic.wordlist.locale,
            mnemonicPassphraseRequired: passphraseRequired,
            mnemonicPassphraseIncluded: passphraseIncluded,
            ...(passphraseIncluded ? { mnemonicPassphrase: this.mnemonic.password }: {}),
            algorithms: this.algorithms,
            accountType: this.accountType,
            path: this.path,
            networkId: this.networkId,
            derivationVersion: this.derivationVersion,
            expectedAddresses,
            expectedAddress: this.address,
            certificateHash: getPqcCertificateHash(this.#certificate)
        };
        return await encryptPqcKeystore(payload, password, options);
    }

    static async fromEncryptedJson(
        json: string,
        password: string | Uint8Array,
        options: PqcEncryptedWalletRestoreOptions
    ): Promise<MultiPqcHDWallet> {
        const payload = await decryptPqcKeystore(json, password, options.progressCallback);
        if (payload.walletMode !== "multi") { throw new TypeError("encrypted wallet is not a multi PQC wallet"); }
        if (options.expectedNetworkId != null && options.expectedNetworkId !== payload.networkId) {
            throw new TypeError("wallet network does not match");
        }
        if (options.wordlist != null && options.wordlist.locale !== payload.mnemonicLocale) {
            throw new TypeError("wallet wordlist locale does not match");
        }
        const wordlist = options.wordlist || wordlists[payload.mnemonicLocale];
        if (wordlist == null) { throw new TypeError(`unsupported mnemonic locale: ${ payload.mnemonicLocale }`); }
        let passphrase = "";
        if (payload.mnemonicPassphraseRequired) {
            passphrase = payload.mnemonicPassphraseIncluded
                ? (payload.mnemonicPassphrase as string): (options.mnemonicPassphrase as string);
            if (typeof(passphrase) !== "string" || passphrase.length === 0) {
                throw new TypeError("mnemonic passphrase is required");
            }
        }
        const mnemonic = Mnemonic.fromEntropy(payload.mnemonicEntropy, passphrase, wordlist);
        const wallet = await MultiPqcHDWallet.fromMnemonic(mnemonic, {
            cryptoProvider: options.cryptoProvider,
            algorithms: payload.algorithms,
            accountType: payload.accountType,
            networkId: payload.networkId,
            path: payload.path,
            derivationVersion: payload.derivationVersion,
            extractable: options.extractable == null ? false: options.extractable
        });
        for (const algorithm of payload.algorithms) {
            if (wallet.getWallet(algorithm).address !== payload.expectedAddresses[algorithm]) {
                throw new Error(`restored ${ algorithm } address does not match`);
            }
        }
        if (wallet.address !== payload.expectedAddress) { throw new Error("restored multi PQC address does not match"); }
        if (getPqcCertificateHash(wallet.#certificate) !== payload.certificateHash) {
            throw new Error("restored multi PQC certificate does not match");
        }
        return wallet;
    }

    async derivePath(path: string): Promise<MultiPqcHDWallet> {
        const wallets: Array<PqcHDWallet> = [ ];
        for (const algorithm of this.algorithms) {
            wallets.push(await this.getWallet(algorithm).derivePath(path));
        }
        return new MultiPqcHDWallet(wallets, this.accountType);
    }

    /**
     * Signs the same message with every configured PQC key and returns the
     * core-types compatible signature structure selected by accountType.
     */
    async signMessageEnvelope(message: string | BytesLike): Promise<SignatureEnvelope> {
        this.#assertActive();
        const pqcSignatures: Array<PqcAlgorithmSignature> = [ ];
        for (const algorithm of this.algorithms) {
            pqcSignatures.push(await this.getWallet(algorithm).signAlgorithmMessage(message));
        }
        const envelope = {
            data: new Uint8Array(),
            pqcSignatures,
            pqcCert: this.certificate
        };
        return this.accountType === "delegated"
            ? { ...envelope, type: SignatureType.Delegated }
            : { ...envelope, type: SignatureType.MultiPqc };
    }

    async signTransaction(tx: TransactionRequest): Promise<string> {
        return await signPqcTransaction(this, tx);
    }

    connect(provider: JsonRpcApiProvider): PqcWalletSigner {
        return new PqcWalletSigner(this, provider);
    }

    async verifyMessageEnvelope(message: string | BytesLike, signature: SignatureEnvelope): Promise<boolean> {
        this.#assertActive();
        const expectedType = this.accountType === "delegated" ? SignatureType.Delegated: SignatureType.MultiPqc;
        if (signature.type !== expectedType || signature.data.length !== 0) { return false; }
        if (signature.pqcSignatures.length !== this.algorithms.length) { return false; }
        if (!isSamePqcCertificate(signature.pqcCert, this.#certificate)) { return false; }
        for (let index = 0; index < this.algorithms.length; index++) {
            const algorithm = this.algorithms[index];
            const innerSignature = signature.pqcSignatures[index];
            if (!await this.getWallet(algorithm).verifyAlgorithmMessage(message, innerSignature)) { return false; }
        }
        return true;
    }

    async destroy(): Promise<void> {
        if (this.#destroyed) { return; }
        this.#destroyed = true;
        await Promise.all(Array.from(this.wallets.values(), (wallet) => wallet.destroy()));
    }

    toJSON(): object {
        return {
            version: 1, keyType: this.keyType, walletMode: this.walletMode, path: this.path, networkId: this.networkId,
            derivationVersion: this.derivationVersion, accountType: this.accountType,
            addressAlgorithm: this.addressAlgorithm, address: this.address,
            wallets: this.algorithms.map((algorithm) => {
                const wallet = this.getWallet(algorithm);
                return {
                    algorithm, address: wallet.address, publicKey: hexlify(wallet.publicKey)
                };
            })
        };
    }
}

/** Creates a multi-algorithm PQC HD wallet without requiring walletMode. */
export async function createRandomMultiPqcHDWallet(options: CreateMultiPqcHDWalletOptions): Promise<MultiPqcHDWallet> {
    return await MultiPqcHDWallet.createRandom(options);
}

/** @deprecated Use createRandomMultiPqcHDWallet instead. */
export async function createRandomPqcHDWallets(options: CreateMultiPqcHDWalletOptions): Promise<MultiPqcHDWallet> {
    return await createRandomMultiPqcHDWallet(options);
}

export async function restorePqcHDWallets(phrase: string, options: MultiPqcHDWalletOptions): Promise<MultiPqcHDWallet> {
    return await MultiPqcHDWallet.fromPhrase(phrase, options);
}
