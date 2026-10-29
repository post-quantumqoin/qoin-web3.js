"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PqcKeystoreDecryptionError = exports.InvalidPqcKeystoreError = void 0;
class InvalidPqcKeystoreError extends Error {
    code = "INVALID_PQC_KEYSTORE";
    constructor(message = "invalid PQC keystore") {
        super(message);
        this.name = "InvalidPqcKeystoreError";
    }
}
exports.InvalidPqcKeystoreError = InvalidPqcKeystoreError;
class PqcKeystoreDecryptionError extends Error {
    code = "PQC_KEYSTORE_DECRYPTION_FAILED";
    constructor() {
        super("incorrect password or corrupt PQC keystore");
        this.name = "PqcKeystoreDecryptionError";
    }
}
exports.PqcKeystoreDecryptionError = PqcKeystoreDecryptionError;
//# sourceMappingURL=pqc-json-keystore-errors.js.map