"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PqcHDWallet = void 0;
const index_js_1 = require("../derivation/index.js");
const pqc_algorithm_js_1 = require("../crypto/pqc-algorithm.js");
const index_js_2 = require("../utils/index.js");
const zeroize_js_1 = require("../utils/zeroize.js");
const mnemonic_js_1 = require("./mnemonic.js");
const mnemonic_entropy_js_1 = require("./mnemonic-entropy.js");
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
                algorithm, source: "mnemonic", keyPair, mnemonic, path: options.path, derivationVersion
            });
        }
        finally {
            (0, zeroize_js_1.zeroize)(masterSeed);
            (0, zeroize_js_1.zeroize)(accountSeed);
        }
    }
    async derivePath(path) {
        return await PqcHDWallet.fromMnemonic(this.mnemonic, {
            cryptoProvider: this.cryptoProvider, networkId: this.networkId,
            algorithm: this.algorithm, path, derivationVersion: this.derivationVersion
        });
    }
    toJSON() {
        return { ...super.toJSON(), path: this.path, derivationVersion: this.derivationVersion };
    }
}
exports.PqcHDWallet = PqcHDWallet;
//# sourceMappingURL=pqc-hd-wallet.js.map