import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
export interface PqcKeyDerivationOptions {
    readonly masterSeed: Uint8Array;
    readonly algorithm: PqcAlgorithm;
    readonly networkId: number;
    readonly path: string;
    readonly version?: number;
}
export declare function derivePqcAccountSeed(options: PqcKeyDerivationOptions): Uint8Array;
//# sourceMappingURL=pqc-key-derivation.d.ts.map