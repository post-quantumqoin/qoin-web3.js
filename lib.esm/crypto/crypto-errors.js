export class QoinCryptoError extends Error {
    code;
    constructor(message, code) {
        super(message);
        this.name = "QoinCryptoError";
        this.code = code;
    }
}
export class UnsupportedPqcAlgorithmError extends QoinCryptoError {
    constructor(algorithm) { super(`unsupported PQC algorithm: ${algorithm}`, "UNSUPPORTED_PQC_ALGORITHM"); }
}
export class InvalidPqcSeedError extends QoinCryptoError {
    constructor() { super("invalid PQC seed", "INVALID_PQC_SEED"); }
}
export class InvalidPqcPrivateKeyError extends QoinCryptoError {
    constructor() { super("invalid PQC private key", "INVALID_PQC_PRIVATE_KEY"); }
}
export class PqcKeyNotFoundError extends QoinCryptoError {
    constructor() { super("PQC key not found", "PQC_KEY_NOT_FOUND"); }
}
//# sourceMappingURL=crypto-errors.js.map