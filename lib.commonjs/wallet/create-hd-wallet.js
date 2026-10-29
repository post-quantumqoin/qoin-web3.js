"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.restoreHDWallet = exports.createRandomHDWallet = void 0;
const index_js_1 = require("../crypto/index.js");
const zeroize_js_1 = require("../utils/zeroize.js");
const hdwallet_js_1 = require("./hdwallet.js");
const mnemonic_js_1 = require("./mnemonic.js");
const mnemonic_entropy_js_1 = require("./mnemonic-entropy.js");
const multi_pqc_hd_wallet_js_1 = require("./multi-pqc-hd-wallet.js");
const pqc_hd_wallet_js_1 = require("./pqc-hd-wallet.js");
async function createRandomHDWallet(options) {
    if (options.keyType === "pqc") {
        if (options.walletMode === "multi") {
            return await multi_pqc_hd_wallet_js_1.MultiPqcHDWallet.createRandom(options);
        }
        return await pqc_hd_wallet_js_1.PqcHDWallet.createRandom(options);
    }
    const words = options.words == null ? 12 : options.words;
    const entropy = (0, index_js_1.randomBytes)((0, mnemonic_entropy_js_1.getMnemonicEntropyLength)(words));
    try {
        const mnemonic = mnemonic_js_1.Mnemonic.fromEntropy(entropy, options.passphrase || "", options.wordlist);
        const wallet = hdwallet_js_1.HDNodeWallet.fromMnemonic(mnemonic, options.path);
        return options.provider == null ? wallet : wallet.connect(options.provider);
    }
    finally {
        (0, zeroize_js_1.zeroize)(entropy);
    }
}
exports.createRandomHDWallet = createRandomHDWallet;
async function restoreHDWallet(options) {
    if (options.keyType === "pqc") {
        if (options.walletMode === "multi") {
            return await multi_pqc_hd_wallet_js_1.MultiPqcHDWallet.fromPhrase(options.phrase, options);
        }
        return await pqc_hd_wallet_js_1.PqcHDWallet.fromPhrase(options.phrase, options);
    }
    const wallet = hdwallet_js_1.HDNodeWallet.fromPhrase(options.phrase, options.passphrase || "", options.path, options.wordlist);
    return options.provider == null ? wallet : wallet.connect(options.provider);
}
exports.restoreHDWallet = restoreHDWallet;
//# sourceMappingURL=create-hd-wallet.js.map