import { PqcWallet } from "./pqc-wallet.js";
import { Wallet } from "./wallet.js";

import type { ImportEccPrivateKeyOptions, ImportPqcPrivateKeyOptions, ImportPrivateKeyWalletOptions } from "./wallet-types.js";

export function importPrivateKeyWallet(options: ImportEccPrivateKeyOptions): Promise<Wallet>;
export function importPrivateKeyWallet(options: ImportPqcPrivateKeyOptions): Promise<PqcWallet>;
export async function importPrivateKeyWallet(options: ImportPrivateKeyWalletOptions): Promise<Wallet | PqcWallet> {
    if (options.keyType === "ecc") { return new Wallet(options.privateKey, options.provider); }
    return await PqcWallet.fromPrivateKey(options.privateKey, options);
}
