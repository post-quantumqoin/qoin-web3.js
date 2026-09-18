import type { PqcKeyPairResult, PqcCryptoProvider } from "../crypto/pqc-crypto-provider.js";
import type { PqcKeyReference } from "../crypto/key-reference.js";
import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
import type { BytesLike } from "../utils/index.js";
import type { PqcSignature, PqcWalletData, PqcWalletSource } from "./wallet-data.js";
export interface PqcWalletOptions {
    readonly cryptoProvider: PqcCryptoProvider;
    readonly networkId: number;
    readonly algorithm?: PqcAlgorithm;
    readonly extractable?: boolean;
}
export interface PqcWalletInit {
    readonly cryptoProvider: PqcCryptoProvider;
    readonly networkId: number;
    readonly algorithm: PqcAlgorithm;
    readonly source: PqcWalletSource;
    readonly keyPair: PqcKeyPairResult;
}
export declare class PqcWallet {
    readonly keyType: "pqc";
    readonly walletMode: "single";
    readonly address: string;
    readonly publicKey: Uint8Array;
    readonly algorithm: PqcAlgorithm;
    readonly keyRef: PqcKeyReference;
    readonly networkId: number;
    readonly source: PqcWalletSource;
    protected readonly cryptoProvider: PqcCryptoProvider;
    protected constructor(init: PqcWalletInit);
    static createRandom(options: PqcWalletOptions): Promise<PqcWallet>;
    static fromPrivateKey(privateKey: string | BytesLike, options: PqcWalletOptions): Promise<PqcWallet>;
    exportPrivateKey(): Promise<string>;
    signMessage(message: string | BytesLike): Promise<PqcSignature>;
    verifyMessage(message: string | BytesLike, signature: PqcSignature): Promise<boolean>;
    toJSON(): PqcWalletData;
}
//# sourceMappingURL=pqc-wallet.d.ts.map