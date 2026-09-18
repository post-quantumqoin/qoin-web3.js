export const QOIN_DEFAULT_PQC_ALGORITHM = "Falcon512";
const algorithms = {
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
export function isPqcAlgorithm(value) {
    return typeof (value) === "string" && Object.prototype.hasOwnProperty.call(algorithms, value);
}
export function getPqcAlgorithmInfo(algorithm) {
    const result = algorithms[algorithm];
    if (result == null) {
        throw new TypeError(`unsupported PQC algorithm: ${algorithm}`);
    }
    return result;
}
export function getPqcAlgorithmById(id) {
    for (const algorithm of Object.keys(algorithms)) {
        if (algorithms[algorithm].id === id) {
            return algorithm;
        }
    }
    throw new TypeError(`unsupported PQC algorithm id: ${id}`);
}
//# sourceMappingURL=pqc-algorithm.js.map