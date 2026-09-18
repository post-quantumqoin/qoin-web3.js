import { HDNodeWallet } from "./hdwallet.js";
import { MultiPqcHDWallet } from "./multi-pqc-hd-wallet.js";
import { PqcHDWallet } from "./pqc-hd-wallet.js";
import type { CreateEccHDWalletOptions, CreateMultiPqcHDWalletUnifiedOptions, CreatePqcHDWalletOptions, RestoreEccHDWalletOptions, RestoreMultiPqcHDWalletOptions, RestorePqcHDWalletOptions } from "./wallet-types.js";
export declare function createRandomHDWallet(options: CreateEccHDWalletOptions): Promise<HDNodeWallet>;
export declare function createRandomHDWallet(options: CreatePqcHDWalletOptions): Promise<PqcHDWallet>;
export declare function createRandomHDWallet(options: CreateMultiPqcHDWalletUnifiedOptions): Promise<MultiPqcHDWallet>;
export declare function restoreHDWallet(options: RestoreEccHDWalletOptions): Promise<HDNodeWallet>;
export declare function restoreHDWallet(options: RestorePqcHDWalletOptions): Promise<PqcHDWallet>;
export declare function restoreHDWallet(options: RestoreMultiPqcHDWalletOptions): Promise<MultiPqcHDWallet>;
//# sourceMappingURL=create-hd-wallet.d.ts.map