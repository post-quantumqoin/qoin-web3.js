export type PqcAlgorithm = "Falcon512" | "Falcon1024" | "Dilithium3" | "Dilithium5";
export type PqcSignatureType = 4 | 5 | 6 | 7;
export interface PqcAlgorithmInfo {
    readonly id: PqcSignatureType;
    readonly name: PqcAlgorithm;
    readonly seedLength: number;
    readonly publicKeyLength: number;
    readonly privateKeyLength: number;
    readonly signatureLength: number;
    readonly supportsContext: boolean;
    readonly supportsPrivateKeyImport: boolean;
}
export declare const QOIN_DEFAULT_PQC_ALGORITHM: PqcAlgorithm;
export declare function isPqcAlgorithm(value: unknown): value is PqcAlgorithm;
export declare function getPqcAlgorithmInfo(algorithm: PqcAlgorithm): PqcAlgorithmInfo;
export declare function getPqcAlgorithmById(id: number): PqcAlgorithm;
//# sourceMappingURL=pqc-algorithm.d.ts.map