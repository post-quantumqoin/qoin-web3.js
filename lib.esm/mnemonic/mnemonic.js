import { getBytes } from "../utils/index.js";
import { Mnemonic } from "../wallet/mnemonic.js";
import { LangEn } from "../wordlists/lang-en.js";
import { validateEntropy } from "./entropy.js";
export class QoinMnemonic {
    phrase;
    entropy;
    passphrase;
    wordlist;
    constructor(mnemonic) {
        this.phrase = mnemonic.phrase;
        this.entropy = getBytes(mnemonic.entropy);
        this.passphrase = mnemonic.password;
        this.wordlist = mnemonic.wordlist;
    }
    static fromEntropy(entropy, passphrase, wordlist) {
        const bytes = getBytes(entropy, "entropy");
        validateEntropy(bytes);
        return new QoinMnemonic(Mnemonic.fromEntropy(bytes, passphrase || "", wordlist || LangEn.wordlist()));
    }
    static fromPhrase(phrase, passphrase, wordlist) {
        return new QoinMnemonic(Mnemonic.fromPhrase(phrase, passphrase || "", wordlist || LangEn.wordlist()));
    }
    static isValid(phrase, wordlist) {
        return Mnemonic.isValidMnemonic(phrase, wordlist || LangEn.wordlist());
    }
}
//# sourceMappingURL=mnemonic.js.map