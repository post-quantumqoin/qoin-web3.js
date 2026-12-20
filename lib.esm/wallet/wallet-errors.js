export class QoinWalletError extends Error {
    code;
    constructor(message, code) {
        super(message);
        this.name = "QoinWalletError";
        this.code = code;
    }
}
export class PrivateKeyExportUnsupportedError extends QoinWalletError {
    constructor() { super("the selected crypto backend does not support private-key export", "PRIVATE_KEY_EXPORT_UNSUPPORTED"); }
}
//# sourceMappingURL=wallet-errors.js.map