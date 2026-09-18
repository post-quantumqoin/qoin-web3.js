export declare class QoinCryptoError extends Error {
    readonly code: string;
    constructor(message: string, code: string);
}
export declare class UnsupportedPqcAlgorithmError extends QoinCryptoError {
    constructor(algorithm: string);
}
export declare class InvalidPqcSeedError extends QoinCryptoError {
    constructor();
}
export declare class InvalidPqcPrivateKeyError extends QoinCryptoError {
    constructor();
}
export declare class PqcKeyNotFoundError extends QoinCryptoError {
    constructor();
}
//# sourceMappingURL=crypto-errors.d.ts.map