import type { Provider } from "../providers/index.js";
import type { BytesLike } from "../utils/index.js";
import type { Wordlist } from "../wordlists/index.js";
import type { CreateMultiPqcHDWalletOptions, MultiPqcHDWalletOptions } from "./multi-pqc-hd-wallet.js";
import type { PqcHDWalletOptions } from "./pqc-hd-wallet.js";
import type { PqcWalletOptions } from "./pqc-wallet.js";
import type { MnemonicWordCount } from "./mnemonic-entropy.js";
export type WalletKeyType = "ecc" | "pqc";
export interface CreateEccHDWalletOptions {
    readonly keyType: "ecc";
    readonly algorithm?: "secp256k1";
    readonly words?: MnemonicWordCount;
    readonly passphrase?: string;
    readonly path?: string;
    readonly wordlist?: Wordlist;
    readonly provider?: null | Provider;
}
export interface CreatePqcHDWalletOptions extends PqcHDWalletOptions {
    readonly keyType: "pqc";
    readonly walletMode?: "single";
    readonly words?: MnemonicWordCount;
}
export interface CreateMultiPqcHDWalletUnifiedOptions extends CreateMultiPqcHDWalletOptions {
    readonly keyType: "pqc";
    readonly walletMode: "multi";
}
export type { MnemonicWordCount } from "./mnemonic-entropy.js";
export type CreateHDWalletOptions = CreateEccHDWalletOptions | CreatePqcHDWalletOptions | CreateMultiPqcHDWalletUnifiedOptions;
export interface RestoreEccHDWalletOptions extends Omit<CreateEccHDWalletOptions, "words"> {
    readonly phrase: string;
}
export interface RestorePqcHDWalletOptions extends Omit<CreatePqcHDWalletOptions, "words"> {
    readonly phrase: string;
}
export interface RestoreMultiPqcHDWalletOptions extends MultiPqcHDWalletOptions {
    readonly keyType: "pqc";
    readonly walletMode: "multi";
    readonly phrase: string;
}
export type RestoreHDWalletOptions = RestoreEccHDWalletOptions | RestorePqcHDWalletOptions | RestoreMultiPqcHDWalletOptions;
export interface ImportEccPrivateKeyOptions {
    readonly keyType: "ecc";
    readonly algorithm?: "secp256k1";
    readonly privateKey: string;
    readonly provider?: null | Provider;
}
export interface ImportPqcPrivateKeyOptions extends PqcWalletOptions {
    readonly keyType: "pqc";
    readonly privateKey: string | BytesLike;
}
export type ImportPrivateKeyWalletOptions = ImportEccPrivateKeyOptions | ImportPqcPrivateKeyOptions;
//# sourceMappingURL=wallet-types.d.ts.map