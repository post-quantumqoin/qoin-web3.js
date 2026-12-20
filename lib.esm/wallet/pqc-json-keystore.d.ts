import type { PqcEncryptOptions, PqcWalletBackupPayload } from "./pqc-json-keystore-types.js";
export declare function isPqcKeystoreJson(json: string): boolean;
export declare function encryptPqcKeystore(payload: PqcWalletBackupPayload, password: string | Uint8Array, options?: PqcEncryptOptions): Promise<string>;
export declare function decryptPqcKeystore(json: string, password: string | Uint8Array, progressCallback?: PqcEncryptOptions["progressCallback"]): Promise<PqcWalletBackupPayload>;
//# sourceMappingURL=pqc-json-keystore.d.ts.map