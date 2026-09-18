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

export const QOIN_DEFAULT_PQC_ALGORITHM: PqcAlgorithm = "Falcon512";

const algorithms: Readonly<Record<PqcAlgorithm, PqcAlgorithmInfo>> = {
    Falcon512: {
        id: 4,
        name: "Falcon512",
        seedLength: 48,
        publicKeyLength: 897,
        privateKeyLength: 1281,
        signatureLength: 692,
        supportsContext: false,
        supportsPrivateKeyImport: false
    },
    Falcon1024: {
        id: 5,
        name: "Falcon1024",
        seedLength: 48,
        publicKeyLength: 1793,
        privateKeyLength: 2305,
        signatureLength: 1332,
        supportsContext: false,
        supportsPrivateKeyImport: false
    },
    Dilithium3: {
        id: 6,
        name: "Dilithium3",
        seedLength: 32,
        publicKeyLength: 1952,
        privateKeyLength: 4016,
        signatureLength: 3293,
        supportsContext: false,
        supportsPrivateKeyImport: false
    },
    Dilithium5: {
        id: 7,
        name: "Dilithium5",
        seedLength: 32,
        publicKeyLength: 2592,
        privateKeyLength: 4880,
        signatureLength: 4595,
        supportsContext: false,
        supportsPrivateKeyImport: false
    }
};

export function isPqcAlgorithm(value: unknown): value is PqcAlgorithm {
    return typeof(value) === "string" && Object.prototype.hasOwnProperty.call(algorithms, value);
}

export function getPqcAlgorithmInfo(algorithm: PqcAlgorithm): PqcAlgorithmInfo {
    const result = algorithms[algorithm];
    if (result == null) { throw new TypeError(`unsupported PQC algorithm: ${ algorithm }`); }
    return result;
}

export function getPqcAlgorithmById(id: number): PqcAlgorithm {
    for (const algorithm of Object.keys(algorithms) as Array<PqcAlgorithm>) {
        if (algorithms[algorithm].id === id) { return algorithm; }
    }
    throw new TypeError(`unsupported PQC algorithm id: ${ id }`);
}
