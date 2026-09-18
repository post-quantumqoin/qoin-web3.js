import { QOIN_DEFAULT_PQC_ALGORITHM } from "../crypto/pqc-algorithm.js";
import { hexlify } from "../utils/index.js";
import { zeroize } from "../utils/zeroize.js";
import { Mnemonic } from "./mnemonic.js";
import { getMnemonicEntropyLength } from "./mnemonic-entropy.js";
import { PqcHDWallet } from "./pqc-hd-wallet.js";
function normalizeAlgorithms(algorithms) {
    const values = algorithms == null || algorithms.length === 0 ? [QOIN_DEFAULT_PQC_ALGORITHM] : algorithms;
    const result = [];
    for (const algorithm of values) {
        if (!result.includes(algorithm)) {
            result.push(algorithm);
        }
    }
    return result;
}
export class MultiPqcHDWallet {
    keyType = "pqc";
    walletMode = "multi";
    mnemonic;
    path;
    networkId;
    algorithms;
    primaryAlgorithm;
    address;
    wallets;
    derivationVersion;
    constructor(wallets, primaryAlgorithm) {
        if (wallets.length === 0) {
            throw new TypeError("at least one PQC algorithm is required");
        }
        const first = wallets[0];
        this.mnemonic = first.mnemonic;
        this.path = first.path;
        this.networkId = first.networkId;
        this.derivationVersion = first.derivationVersion;
        this.algorithms = wallets.map((wallet) => wallet.algorithm);
        this.primaryAlgorithm = primaryAlgorithm == null ? first.algorithm : primaryAlgorithm;
        const result = new Map();
        for (const wallet of wallets) {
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
        if (result.get(this.primaryAlgorithm) == null) {
            throw new TypeError("primary algorithm is not included in wallets");
        }
        this.wallets = result;
        this.address = this.primaryWallet.address;
    }
    get primaryWallet() {
        const wallet = this.wallets.get(this.primaryAlgorithm);
        if (wallet == null) {
            throw new TypeError("primary wallet is unavailable");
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
        return new MultiPqcHDWallet(wallets, options.primaryAlgorithm);
    }
    async derivePath(path) {
        const wallets = [];
        for (const algorithm of this.algorithms) {
            wallets.push(await this.getWallet(algorithm).derivePath(path));
        }
        return new MultiPqcHDWallet(wallets, this.primaryAlgorithm);
    }
    async signMessage(message) {
        const signatures = [];
        for (const algorithm of this.algorithms) {
            const wallet = this.getWallet(algorithm);
            const signature = await wallet.signMessage(message);
            signatures.push({ ...signature, address: wallet.address });
        }
        return { version: 1, keyType: "pqc", signatureMode: "multi", networkId: this.networkId, path: this.path, signatures };
    }
    async verifyMessage(message, signature) {
        if (signature.keyType !== "pqc" || signature.signatureMode !== "multi" || signature.networkId !== this.networkId || signature.path !== this.path) {
            return false;
        }
        if (signature.signatures.length !== this.algorithms.length) {
            return false;
        }
        const seen = new Set();
        for (const entry of signature.signatures) {
            if (seen.has(entry.algorithm)) {
                return false;
            }
            seen.add(entry.algorithm);
            const wallet = this.wallets.get(entry.algorithm);
            if (wallet == null || entry.address !== wallet.address) {
                return false;
            }
            if (!await wallet.verifyMessage(message, entry)) {
                return false;
            }
        }
        for (const algorithm of this.algorithms) {
            if (!seen.has(algorithm)) {
                return false;
            }
        }
        return true;
    }
    toJSON() {
        return {
            version: 1, keyType: this.keyType, walletMode: this.walletMode, path: this.path, networkId: this.networkId,
            derivationVersion: this.derivationVersion, primaryAlgorithm: this.primaryAlgorithm, address: this.address,
            wallets: this.algorithms.map((algorithm) => {
                const wallet = this.getWallet(algorithm);
                return {
                    algorithm, address: wallet.address, publicKey: hexlify(wallet.publicKey)
                };
            })
        };
    }
}
export async function createRandomPqcHDWallets(options) {
    return await MultiPqcHDWallet.createRandom(options);
}
export async function restorePqcHDWallets(phrase, options) {
    return await MultiPqcHDWallet.fromPhrase(phrase, options);
}
//# sourceMappingURL=multi-pqc-hd-wallet.js.map