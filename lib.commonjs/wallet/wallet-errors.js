"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrivateKeyExportUnsupportedError = exports.QoinWalletError = void 0;
class QoinWalletError extends Error {
    code;
    constructor(message, code) {
        super(message);
        this.name = "QoinWalletError";
        this.code = code;
    }
}
exports.QoinWalletError = QoinWalletError;
class PrivateKeyExportUnsupportedError extends QoinWalletError {
    constructor() { super("the selected crypto backend does not support private-key export", "PRIVATE_KEY_EXPORT_UNSUPPORTED"); }
}
exports.PrivateKeyExportUnsupportedError = PrivateKeyExportUnsupportedError;
//# sourceMappingURL=wallet-errors.js.map