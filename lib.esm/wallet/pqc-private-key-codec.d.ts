import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
export interface DecodedPqcPrivateKey {
    readonly version: number;
    readonly algorithm: PqcAlgorithm;
    readonly privateKey: Uint8Array;
}
export declare function validatePqcPrivateKey(value: DecodedPqcPrivateKey): void;
export declare function encodePqcPrivateKey(value: DecodedPqcPrivateKey): string;
export declare function decodePqcPrivateKey(encoded: string): DecodedPqcPrivateKey;
//# sourceMappingURL=pqc-private-key-codec.d.ts.map