import { Mnemonic } from "./mnemonic.js";
import { PqcHDWallet } from "./pqc-hd-wallet.js";
import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
import type { BytesLike } from "../utils/index.js";
import type { PqcHDWalletOptions } from "./pqc-hd-wallet.js";
import type { PqcSignature } from "./wallet-data.js";
export interface MultiPqcHDWalletOptions extends Omit<PqcHDWalletOptions, "algorithm"> {
    readonly algorithms?: readonly PqcAlgorithm[];
    readonly primaryAlgorithm?: PqcAlgorithm;
}
export interface CreateMultiPqcHDWalletOptions extends MultiPqcHDWalletOptions {
    readonly words?: 12 | 24;
}
export interface MultiPqcSignatureEntry extends PqcSignature {
    readonly address: string;
}
export interface MultiPqcSignature {
    readonly version: number;
    readonly keyType: "pqc";
    readonly signatureMode: "multi";
    readonly networkId: number;
    readonly path: string;
    readonly signatures: ReadonlyArray<MultiPqcSignatureEntry>;
}
export declare class MultiPqcHDWallet {
    readonly keyType: "pqc";
    readonly walletMode: "multi";
    readonly mnemonic: Mnemonic;
    readonly path: string;
    readonly networkId: number;
    readonly algorithms: readonly PqcAlgorithm[];
    readonly primaryAlgorithm: PqcAlgorithm;
    readonly address: string;
    readonly wallets: ReadonlyMap<PqcAlgorithm, PqcHDWallet>;
    readonly derivationVersion: number;
    private constructor();
    get primaryWallet(): PqcHDWallet;
    get addresses(): ReadonlyMap<PqcAlgorithm, string>;
    getWallet(algorithm: PqcAlgorithm): PqcHDWallet;
    static createRandom(options: CreateMultiPqcHDWalletOptions): Promise<MultiPqcHDWallet>;
    static fromPhrase(phrase: string, options: MultiPqcHDWalletOptions): Promise<MultiPqcHDWallet>;
    static fromMnemonic(mnemonic: Mnemonic, options: MultiPqcHDWalletOptions): Promise<MultiPqcHDWallet>;
    derivePath(path: string): Promise<MultiPqcHDWallet>;
    signMessage(message: string | BytesLike): Promise<MultiPqcSignature>;
    verifyMessage(message: string | BytesLike, signature: MultiPqcSignature): Promise<boolean>;
    toJSON(): object;
}
export declare function createRandomPqcHDWallets(options: CreateMultiPqcHDWalletOptions): Promise<MultiPqcHDWallet>;
export declare function restorePqcHDWallets(phrase: string, options: MultiPqcHDWalletOptions): Promise<MultiPqcHDWallet>;
//# sourceMappingURL=multi-pqc-hd-wallet.d.ts.map