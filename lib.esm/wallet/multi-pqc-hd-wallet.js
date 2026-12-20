import { getPqcDelegatedAddress } from "../crypto/pqc-address.js";
import { comparePqcAlgorithms, copyPqcCertificate, createPqcCertificate, getPqcCertificateHash, isSamePqcCertificate, sortPqcAlgorithms } from "../crypto/pqc-certificate.js";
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
function normalizeAlgorithms(algorithms) {
    if (algorithms.length < 2) {
        throw new TypeError("multi PQC wallet requires at least two algorithms");
    }
    if (new Set(algorithms).size !== algorithms.length) {
        throw new TypeError("multi PQC wallet algorithms must be unique");
    }
    return sortPqcAlgorithms(algorithms);
}
function normalizeAccountType(accountType) {
    if (accountType == null) {
        return "delegated";
    }
    if (accountType !== "delegated" && accountType !== "multi-pqc") {
        throw new TypeError(`unsupported PQC account type: ${accountType}`);
    }
    return accountType;
}
export class MultiPqcHDWallet {
    keyType = "pqc";
    walletMode = "multi";
    accountType;
    mnemonic;
    path;
    networkId;
    algorithms;
    /** The canonical first algorithm whose public key defines address. */
    addressAlgorithm;
    address;
    /** Certificate keys use the exact same canonical order as algorithms. */
    wallets;
    derivationVersion;
    #certificate;
    #destroyed = false;
    constructor(wallets, accountType = "delegated") {
        if (wallets.length === 0) {
            throw new TypeError("at least one PQC algorithm is required");
        }
        const canonicalWallets = [...wallets].sort((left, right) => comparePqcAlgorithms(left.algorithm, right.algorithm));
        const first = canonicalWallets[0];
        this.mnemonic = first.mnemonic;
        this.path = first.path;
        this.networkId = first.networkId;
        this.derivationVersion = first.derivationVersion;
        this.accountType = normalizeAccountType(accountType);
        this.algorithms = canonicalWallets.map((wallet) => wallet.algorithm);
        this.addressAlgorithm = first.algorithm;
        const result = new Map();
        for (const wallet of canonicalWallets) {
            if (wallet.mnemonic.phrase !== this.mnemonic.phrase) {
                throw new TypeError("wallet mnemonics do not match");
            }
            if (wallet.path !== this.path) {
                throw new TypeError("wallet paths do not match");
            }
            if (wallet.networkId !== this.networkId) {
                throw new TypeError("wallet network ids do not match");
            }
            if (wallet.derivationVersion !== this.derivationVersion) {
                throw new TypeError("wallet derivation versions do not match");
            }
            result.set(wallet.algorithm, wallet);
        }
        this.wallets = result;
        this.#certificate = createPqcCertificate(canonicalWallets.map((wallet) => ({
            algorithm: wallet.algorithm,
            publicKey: wallet.publicKey,
            keyRef: wallet.keyRef
        })));
        const addressPublicKey = this.#certificate.publicKeys[0];
        if (addressPublicKey == null) {
            throw new TypeError("PQC certificate has no public keys");
        }
        this.address = getPqcDelegatedAddress(addressPublicKey);
    }
    get certificate() { return copyPqcCertificate(this.#certificate); }
    get destroyed() { return this.#destroyed; }
    #assertActive() {
        if (this.#destroyed) {
            throw new Error("multi PQC wallet has been destroyed");
        }
    }
    get addressWallet() {
        const wallet = this.wallets.get(this.addressAlgorithm);
        if (wallet == null) {
            throw new TypeError("address wallet is unavailable");
        }
        return wallet;
    }
    get addresses() {
        const result = new Map();
        for (const wallet of this.wallets.values()) {
            result.set(wallet.algorithm, wallet.address);
        }
        return result;
    }
    getWallet(algorithm) {
        const wallet = this.wallets.get(algorithm);
        if (wallet == null) {
            throw new TypeError(`wallet not available for algorithm: ${algorithm}`);
        }
        return wallet;
    }
    static async createRandom(options) {
        const words = options.words == null ? 24 : options.words;
        if (words !== 12 && words !== 24) {
            throw new TypeError("words must be 12 or 24");
        }
        const entropy = await options.cryptoProvider.randomBytes(getMnemonicEntropyLength(words));
        try {
            const mnemonic = Mnemonic.fromEntropy(entropy, options.passphrase || "", options.wordlist);
            return await MultiPqcHDWallet.fromMnemonic(mnemonic, options);
        }
        finally {
            zeroize(entropy);
        }
    }
    static async fromPhrase(phrase, options) {
        const mnemonic = Mnemonic.fromPhrase(phrase, options.passphrase || "", options.wordlist);
        return await MultiPqcHDWallet.fromMnemonic(mnemonic, options);
    }
    static async fromMnemonic(mnemonic, options) {
        const algorithms = normalizeAlgorithms(options.algorithms);
        const wallets = [];
        for (const algorithm of algorithms) {
            wallets.push(await PqcHDWallet.fromMnemonic(mnemonic, { ...options, algorithm }));
        }
        return new MultiPqcHDWallet(wallets, normalizeAccountType(options.accountType));
    }
    async encrypt(password, options = {}) {
        const passphraseRequired = this.mnemonic.password.length > 0;
        const passphraseIncluded = passphraseRequired && options.includeMnemonicPassphrase === true;
        const expectedAddresses = {};
        for (const algorithm of this.algorithms) {
            expectedAddresses[algorithm] = this.getWallet(algorithm).address;
        }
        const payload = {
            version: 2,
            walletMode: "multi",
            mnemonicEntropy: this.mnemonic.entropy,
            mnemonicLocale: this.mnemonic.wordlist.locale,
            mnemonicPassphraseRequired: passphraseRequired,
            mnemonicPassphraseIncluded: passphraseIncluded,
            ...(passphraseIncluded ? { mnemonicPassphrase: this.mnemonic.password } : {}),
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
    static async fromEncryptedJson(json, password, options) {
        const payload = await decryptPqcKeystore(json, password, options.progressCallback);
        if (payload.walletMode !== "multi") {
            throw new TypeError("encrypted wallet is not a multi PQC wallet");
        }
        if (options.expectedNetworkId != null && options.expectedNetworkId !== payload.networkId) {
            throw new TypeError("wallet network does not match");
        }
        if (options.wordlist != null && options.wordlist.locale !== payload.mnemonicLocale) {
            throw new TypeError("wallet wordlist locale does not match");
        }
        const wordlist = options.wordlist || wordlists[payload.mnemonicLocale];
        if (wordlist == null) {
            throw new TypeError(`unsupported mnemonic locale: ${payload.mnemonicLocale}`);
        }
        let passphrase = "";
        if (payload.mnemonicPassphraseRequired) {
            passphrase = payload.mnemonicPassphraseIncluded
                ? payload.mnemonicPassphrase : options.mnemonicPassphrase;
            if (typeof (passphrase) !== "string" || passphrase.length === 0) {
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
            extractable: options.extractable == null ? false : options.extractable
        });
        for (const algorithm of payload.algorithms) {
            if (wallet.getWallet(algorithm).address !== payload.expectedAddresses[algorithm]) {
                throw new Error(`restored ${algorithm} address does not match`);
            }
        }
        if (wallet.address !== payload.expectedAddress) {
            throw new Error("restored multi PQC address does not match");
        }
        if (getPqcCertificateHash(wallet.#certificate) !== payload.certificateHash) {
            throw new Error("restored multi PQC certificate does not match");
        }
        return wallet;
    }
    async derivePath(path) {
        const wallets = [];
        for (const algorithm of this.algorithms) {
            wallets.push(await this.getWallet(algorithm).derivePath(path));
        }
        return new MultiPqcHDWallet(wallets, this.accountType);
    }
    /**
     * Signs the same message with every configured PQC key and returns the
     * core-types compatible signature structure selected by accountType.
     */
    async signMessageEnvelope(message) {
        this.#assertActive();
        const pqcSignatures = [];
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
    async signTransaction(tx) {
        return await signPqcTransaction(this, tx);
    }
    connect(provider) {
        return new PqcWalletSigner(this, provider);
    }
    async verifyMessageEnvelope(message, signature) {
        this.#assertActive();
        const expectedType = this.accountType === "delegated" ? SignatureType.Delegated : SignatureType.MultiPqc;
        if (signature.type !== expectedType || signature.data.length !== 0) {
            return false;
        }
        if (signature.pqcSignatures.length !== this.algorithms.length) {
            return false;
        }
        if (!isSamePqcCertificate(signature.pqcCert, this.#certificate)) {
            return false;
        }
        for (let index = 0; index < this.algorithms.length; index++) {
            const algorithm = this.algorithms[index];
            const innerSignature = signature.pqcSignatures[index];
            if (!await this.getWallet(algorithm).verifyAlgorithmMessage(message, innerSignature)) {
                return false;
            }
        }
        return true;
    }
    async destroy() {
        if (this.#destroyed) {
            return;
        }
        this.#destroyed = true;
        await Promise.all(Array.from(this.wallets.values(), (wallet) => wallet.destroy()));
    }
    toJSON() {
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
export async function createRandomMultiPqcHDWallet(options) {
    return await MultiPqcHDWallet.createRandom(options);
}
/** @deprecated Use createRandomMultiPqcHDWallet instead. */
export async function createRandomPqcHDWallets(options) {
    return await createRandomMultiPqcHDWallet(options);
}
export async function restorePqcHDWallets(phrase, options) {
    return await MultiPqcHDWallet.fromPhrase(phrase, options);
}
//# sourceMappingURL=multi-pqc-hd-wallet.js.map