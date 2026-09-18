import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
import type { PqcKeyReference } from "../crypto/key-reference.js";
export type PqcWalletSource = "random" | "mnemonic" | "private-key";
export type PqcPersistedKeyReference = Exclude<PqcKeyReference, {
    readonly type: "memory";
}>;
export interface PqcWalletData {
    readonly version: number;
    readonly address: string;
    readonly publicKey: string;
    readonly algorithm: PqcAlgorithm;
    readonly keyRef?: PqcPersistedKeyReference;
    readonly source: PqcWalletSource;
    readonly networkId: number;
    readonly path?: string;
    readonly derivationVersion?: number;
}
export interface PqcSignature {
    readonly version: number;
    readonly algorithm: PqcAlgorithm;
    readonly publicKey: string;
    readonly signature: string;
}
//# sourceMappingURL=wallet-data.d.ts.map