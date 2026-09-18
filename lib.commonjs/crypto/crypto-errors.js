"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PqcKeyNotFoundError = exports.InvalidPqcPrivateKeyError = exports.InvalidPqcSeedError = exports.UnsupportedPqcAlgorithmError = exports.QoinCryptoError = void 0;
class QoinCryptoError extends Error {
    code;
    constructor(message, code) {
        super(message);
        this.name = "QoinCryptoError";
        this.code = code;
    }
}
exports.QoinCryptoError = QoinCryptoError;
class UnsupportedPqcAlgorithmError extends QoinCryptoError {
    constructor(algorithm) { super(`unsupported PQC algorithm: ${algorithm}`, "UNSUPPORTED_PQC_ALGORITHM"); }
}
exports.UnsupportedPqcAlgorithmError = UnsupportedPqcAlgorithmError;
class InvalidPqcSeedError extends QoinCryptoError {
    constructor() { super("invalid PQC seed", "INVALID_PQC_SEED"); }
}
exports.InvalidPqcSeedError = InvalidPqcSeedError;
class InvalidPqcPrivateKeyError extends QoinCryptoError {
    constructor() { super("invalid PQC private key", "INVALID_PQC_PRIVATE_KEY"); }
}
exports.InvalidPqcPrivateKeyError = InvalidPqcPrivateKeyError;
class PqcKeyNotFoundError extends QoinCryptoError {
    constructor() { super("PQC key not found", "PQC_KEY_NOT_FOUND"); }
}
exports.PqcKeyNotFoundError = PqcKeyNotFoundError;
//# sourceMappingURL=crypto-errors.js.map