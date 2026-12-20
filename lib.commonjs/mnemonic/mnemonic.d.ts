import type { BytesLike } from "../utils/index.js";
import type { Wordlist } from "../wordlists/index.js";
export declare class QoinMnemonic {
    readonly phrase: string;
    readonly entropy: Uint8Array;
    readonly passphrase: string;
    readonly wordlist: Wordlist;
    private constructor();
    static fromEntropy(entropy: BytesLike, passphrase?: string, wordlist?: Wordlist): QoinMnemonic;
    static fromPhrase(phrase: string, passphrase?: string, wordlist?: Wordlist): QoinMnemonic;
    static isValid(phrase: string, wordlist?: Wordlist): boolean;
}
//# sourceMappingURL=mnemonic.d.ts.map