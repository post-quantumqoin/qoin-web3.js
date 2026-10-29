import { derivePqcAccountSeed, QOIN_PQC_DERIVATION_VERSION } from "../derivation/index.js";
import { QOIN_DEFAULT_PQC_ALGORITHM } from "../crypto/pqc-algorithm.js";
import { getBytes } from "../utils/index.js";
import { zeroize } from "../utils/zeroize.js";
import { wordlists } from "../wordlists/index.js";
import { Mnemonic } from "./mnemonic.js";
import { getMnemonicEntropyLength } from "./mnemonic-entropy.js";
import { decryptPqcKeystore, encryptPqcKeystore } from "./pqc-json-keystore.js";
import { PqcWallet } from "./pqc-wallet.js";
export class PqcHDWallet extends PqcWallet {
    mnemonic;
    path;
    derivationVersion;
    constructor(init) {
        super(init);
        this.mnemonic = init.mnemonic;
        this.path = init.path;
        this.derivationVersion = init.derivationVersion;
    }
    static async createRandom(options) {
        const words = options.words == null ? 24 : options.words;
        if (words !== 12 && words !== 24) {
            throw new TypeError("words must be 12 or 24");
        }
        const entropy = await options.cryptoProvider.randomBytes(getMnemonicEntropyLength(words));
        try {
            const mnemonic = Mnemonic.fromEntropy(entropy, options.passphrase || "", options.wordlist);
            return await PqcHDWallet.fromMnemonic(mnemonic, options);
        }
        finally {
            zeroize(entropy);
        }
    }
    static async fromPhrase(phrase, options) {
        const mnemonic = Mnemonic.fromPhrase(phrase, options.passphrase || "", options.wordlist);
        return await PqcHDWallet.fromMnemonic(mnemonic, options);
    }
    static async fromMnemonic(mnemonic, options) {
        const algorithm = options.algorithm || QOIN_DEFAULT_PQC_ALGORITHM;
        const derivationVersion = options.derivationVersion == null ? QOIN_PQC_DERIVATION_VERSION : options.derivationVersion;
        const masterSeed = getBytes(mnemonic.computeSeed());
        let accountSeed = null;
        try {
            accountSeed = derivePqcAccountSeed({ masterSeed, algorithm, networkId: options.networkId, path: options.path, version: derivationVersion });
            const keyPair = await options.cryptoProvider.keyPairFromSeed({ algorithm, seed: accountSeed, extractable: options.extractable });
            return new PqcHDWallet({
                cryptoProvider: options.cryptoProvider, networkId: options.networkId,
                algorithm, source: "mnemonic", keyPair, mnemonic, path: options.path, derivationVersion,
                extractable: options.extractable
            });
        }
        finally {
            zeroize(masterSeed);
            zeroize(accountSeed);
        }
    }
    async encrypt(password, options = {}) {
        const passphraseRequired = this.mnemonic.password.length > 0;
        const passphraseIncluded = passphraseRequired && options.includeMnemonicPassphrase === true;
        const payload = {
            version: 2,
            walletMode: "single",
            mnemonicEntropy: this.mnemonic.entropy,
            mnemonicLocale: this.mnemonic.wordlist.locale,
            mnemonicPassphraseRequired: passphraseRequired,
            mnemonicPassphraseIncluded: passphraseIncluded,
            ...(passphraseIncluded ? { mnemonicPassphrase: this.mnemonic.password } : {}),
            algorithm: this.algorithm,
            path: this.path,
            networkId: this.networkId,
            derivationVersion: this.derivationVersion,
            expectedAddress: this.address
        };
        return await encryptPqcKeystore(payload, password, options);
    }
    static async fromEncryptedJson(json, password, options) {
        const payload = await decryptPqcKeystore(json, password, options.progressCallback);
        if (payload.walletMode !== "single") {
            throw new TypeError("encrypted wallet is not a single PQC wallet");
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
        const wallet = await PqcHDWallet.fromMnemonic(mnemonic, {
            cryptoProvider: options.cryptoProvider,
            algorithm: payload.algorithm,
            networkId: payload.networkId,
            path: payload.path,
            derivationVersion: payload.derivationVersion,
            extractable: options.extractable == null ? false : options.extractable
        });
        if (wallet.address !== payload.expectedAddress) {
            throw new Error("restored wallet address does not match");
        }
        return wallet;
    }
    async derivePath(path) {
        return await PqcHDWallet.fromMnemonic(this.mnemonic, {
            cryptoProvider: this.cryptoProvider, networkId: this.networkId,
            algorithm: this.algorithm, path, derivationVersion: this.derivationVersion,
            extractable: this.extractable
        });
    }
    toJSON() {
        return { ...super.toJSON(), path: this.path, derivationVersion: this.derivationVersion };
    }
}
//# sourceMappingURL=pqc-hd-wallet.js.map