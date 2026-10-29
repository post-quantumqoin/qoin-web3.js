import { Mnemonic } from "./mnemonic.js";
import { PqcWallet } from "./pqc-wallet.js";
import type { Wordlist } from "../wordlists/index.js";
import type { PqcWalletOptions } from "./pqc-wallet.js";
import type { PqcWalletData } from "./wallet-data.js";
import type { PqcEncryptedWalletRestoreOptions, PqcEncryptOptions } from "./pqc-json-keystore-types.js";
export interface PqcHDWalletOptions extends PqcWalletOptions {
    readonly path: string;
    readonly passphrase?: string;
    readonly wordlist?: Wordlist;
    readonly derivationVersion?: number;
}
export declare class PqcHDWallet extends PqcWallet {
    readonly mnemonic: Mnemonic;
    readonly path: string;
    readonly derivationVersion: number;
    private constructor();
    static createRandom(options: PqcHDWalletOptions & {
        words?: 12 | 24;
    }): Promise<PqcHDWallet>;
    static fromPhrase(phrase: string, options: PqcHDWalletOptions): Promise<PqcHDWallet>;
    static fromMnemonic(mnemonic: Mnemonic, options: PqcHDWalletOptions): Promise<PqcHDWallet>;
    encrypt(password: string | Uint8Array, options?: PqcEncryptOptions): Promise<string>;
    static fromEncryptedJson(json: string, password: string | Uint8Array, options: PqcEncryptedWalletRestoreOptions): Promise<PqcHDWallet>;
    derivePath(path: string): Promise<PqcHDWallet>;
    toJSON(): PqcWalletData;
}
//# sourceMappingURL=pqc-hd-wallet.d.ts.map