import { randomBytes } from "../crypto/index.js";
import { zeroize } from "../utils/zeroize.js";
import { HDNodeWallet } from "./hdwallet.js";
import { Mnemonic } from "./mnemonic.js";
import { getMnemonicEntropyLength } from "./mnemonic-entropy.js";
import { MultiPqcHDWallet } from "./multi-pqc-hd-wallet.js";
import { PqcHDWallet } from "./pqc-hd-wallet.js";

import type {
    CreateEccHDWalletOptions, CreateHDWalletOptions, CreateMultiPqcHDWalletUnifiedOptions, CreatePqcHDWalletOptions,
    RestoreEccHDWalletOptions, RestoreHDWalletOptions, RestoreMultiPqcHDWalletOptions, RestorePqcHDWalletOptions
} from "./wallet-types.js";

export function createRandomHDWallet(options: CreateEccHDWalletOptions): Promise<HDNodeWallet>;
export function createRandomHDWallet(options: CreatePqcHDWalletOptions): Promise<PqcHDWallet>;
export function createRandomHDWallet(options: CreateMultiPqcHDWalletUnifiedOptions): Promise<MultiPqcHDWallet>;
export async function createRandomHDWallet(options: CreateHDWalletOptions): Promise<HDNodeWallet | PqcHDWallet | MultiPqcHDWallet> {
    if (options.keyType === "pqc") {
        if (options.walletMode === "multi") { return await MultiPqcHDWallet.createRandom(options); }
        return await PqcHDWallet.createRandom(options);
    }

    const words = options.words == null ? 12 : options.words;
    const entropy = randomBytes(getMnemonicEntropyLength(words));
    try {
        const mnemonic = Mnemonic.fromEntropy(entropy, options.passphrase || "", options.wordlist);
        const wallet = HDNodeWallet.fromMnemonic(mnemonic, options.path);
        return options.provider == null ? wallet : wallet.connect(options.provider);
    } finally { zeroize(entropy); }
}

export function restoreHDWallet(options: RestoreEccHDWalletOptions): Promise<HDNodeWallet>;
export function restoreHDWallet(options: RestorePqcHDWalletOptions): Promise<PqcHDWallet>;
export function restoreHDWallet(options: RestoreMultiPqcHDWalletOptions): Promise<MultiPqcHDWallet>;
export async function restoreHDWallet(options: RestoreHDWalletOptions): Promise<HDNodeWallet | PqcHDWallet | MultiPqcHDWallet> {
    if (options.keyType === "pqc") {
        if (options.walletMode === "multi") { return await MultiPqcHDWallet.fromPhrase(options.phrase, options); }
        return await PqcHDWallet.fromPhrase(options.phrase, options);
    }

    const wallet = HDNodeWallet.fromPhrase(options.phrase, options.passphrase || "", options.path, options.wordlist);
    return options.provider == null ? wallet : wallet.connect(options.provider);
}
