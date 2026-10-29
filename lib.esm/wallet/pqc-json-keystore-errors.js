export class InvalidPqcKeystoreError extends Error {
    code = "INVALID_PQC_KEYSTORE";
    constructor(message = "invalid PQC keystore") {
        super(message);
        this.name = "InvalidPqcKeystoreError";
    }
}
export class PqcKeystoreDecryptionError extends Error {
    code = "PQC_KEYSTORE_DECRYPTION_FAILED";
    constructor() {
        super("incorrect password or corrupt PQC keystore");
        this.name = "PqcKeystoreDecryptionError";
    }
}
//# sourceMappingURL=pqc-json-keystore-errors.js.map