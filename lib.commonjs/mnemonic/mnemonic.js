"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QoinMnemonic = void 0;
const index_js_1 = require("../utils/index.js");
const mnemonic_js_1 = require("../wallet/mnemonic.js");
const lang_en_js_1 = require("../wordlists/lang-en.js");
const entropy_js_1 = require("./entropy.js");
class QoinMnemonic {
    phrase;
    entropy;
    passphrase;
    wordlist;
    constructor(mnemonic) {
        this.phrase = mnemonic.phrase;
        this.entropy = (0, index_js_1.getBytes)(mnemonic.entropy);
        this.passphrase = mnemonic.password;
        this.wordlist = mnemonic.wordlist;
    }
    static fromEntropy(entropy, passphrase, wordlist) {
        const bytes = (0, index_js_1.getBytes)(entropy, "entropy");
        (0, entropy_js_1.validateEntropy)(bytes);
        return new QoinMnemonic(mnemonic_js_1.Mnemonic.fromEntropy(bytes, passphrase || "", wordlist || lang_en_js_1.LangEn.wordlist()));
    }
    static fromPhrase(phrase, passphrase, wordlist) {
        return new QoinMnemonic(mnemonic_js_1.Mnemonic.fromPhrase(phrase, passphrase || "", wordlist || lang_en_js_1.LangEn.wordlist()));
    }
    static isValid(phrase, wordlist) {
        return mnemonic_js_1.Mnemonic.isValidMnemonic(phrase, wordlist || lang_en_js_1.LangEn.wordlist());
    }
}
exports.QoinMnemonic = QoinMnemonic;
//# sourceMappingURL=mnemonic.js.map