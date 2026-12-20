export declare class QoinWalletError extends Error {
    readonly code: string;
    constructor(message: string, code: string);
}
export declare class PrivateKeyExportUnsupportedError extends QoinWalletError {
    constructor();
}
//# sourceMappingURL=wallet-errors.d.ts.map