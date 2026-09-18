import { PqcWallet } from "./pqc-wallet.js";
import { Wallet } from "./wallet.js";
import type { ImportEccPrivateKeyOptions, ImportPqcPrivateKeyOptions } from "./wallet-types.js";
export declare function importPrivateKeyWallet(options: ImportEccPrivateKeyOptions): Promise<Wallet>;
export declare function importPrivateKeyWallet(options: ImportPqcPrivateKeyOptions): Promise<PqcWallet>;
//# sourceMappingURL=import-private-key-wallet.d.ts.map