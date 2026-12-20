"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PqcHDWallet = void 0;
const index_js_1 = require("../derivation/index.js");
const pqc_algorithm_js_1 = require("../crypto/pqc-algorithm.js");
const index_js_2 = require("../utils/index.js");
const zeroize_js_1 = require("../utils/zeroize.js");
const index_js_3 = require("../wordlists/index.js");
const mnemonic_js_1 = require("./mnemonic.js");
const mnemonic_entropy_js_1 = require("./mnemonic-entropy.js");
const pqc_json_keystore_js_1 = require("./pqc-json-keystore.js");
const pqc_wallet_js_1 = require("./pqc-wallet.js");
class PqcHDWallet extends pqc_wallet_js_1.PqcWallet {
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
        const entropy = await options.cryptoProvider.randomBytes((0, mnemonic_entropy_js_1.getMnemonicEntropyLength)(words));
        try {
            const mnemonic = mnemonic_js_1.Mnemonic.fromEntropy(entropy, options.passphrase || "", options.wordlist);
            return await PqcHDWallet.fromMnemonic(mnemonic, options);
        }
        finally {
            (0, zeroize_js_1.zeroize)(entropy);
        }
    }
    static async fromPhrase(phrase, options) {
        const mnemonic = mnemonic_js_1.Mnemonic.fromPhrase(phrase, options.passphrase || "", options.wordlist);
        return await PqcHDWallet.fromMnemonic(mnemonic, options);
    }
    static async fromMnemonic(mnemonic, options) {
        const algorithm = options.algorithm || pqc_algorithm_js_1.QOIN_DEFAULT_PQC_ALGORITHM;
        const derivationVersion = options.derivationVersion == null ? index_js_1.QOIN_PQC_DERIVATION_VERSION : options.derivationVersion;
        const masterSeed = (0, index_js_2.getBytes)(mnemonic.computeSeed());
        let accountSeed = null;
        try {
            accountSeed = (0, index_js_1.derivePqcAccountSeed)({ masterSeed, algorithm, networkId: options.networkId, path: options.path, version: derivationVersion });
            const keyPair = await options.cryptoProvider.keyPairFromSeed({ algorithm, seed: accountSeed, extractable: options.extractable });
            return new PqcHDWallet({
                cryptoProvider: options.cryptoProvider, networkId: options.networkId,
                algorithm, source: "mnemonic", keyPair, mnemonic, path: options.path, derivationVersion,
                extractable: options.extractable
            });
        }
        finally {
            (0, zeroize_js_1.zeroize)(masterSeed);
            (0, zeroize_js_1.zeroize)(accountSeed);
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
        return await (0, pqc_json_keystore_js_1.encryptPqcKeystore)(payload, password, options);
    }
    static async fromEncryptedJson(json, password, options) {
        const payload = await (0, pqc_json_keystore_js_1.decryptPqcKeystore)(json, password, options.progressCallback);
        if (payload.walletMode !== "single") {
            throw new TypeError("encrypted wallet is not a single PQC wallet");
        }
        if (options.expectedNetworkId != null && options.expectedNetworkId !== payload.networkId) {
            throw new TypeError("wallet network does not match");
        }
        if (options.wordlist != null && options.wordlist.locale !== payload.mnemonicLocale) {
            throw new TypeError("wallet wordlist locale does not match");
        }
        const wordlist = options.wordlist || index_js_3.wordlists[payload.mnemonicLocale];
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
        const mnemonic = mnemonic_js_1.Mnemonic.fromEntropy(payload.mnemonicEntropy, passphrase, wordlist);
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
exports.PqcHDWallet = PqcHDWallet;
//# sourceMappingURL=pqc-hd-wallet.js.map