import type { ProgressCallback } from "../crypto/index.js";
import type { PqcCryptoProvider } from "../crypto/pqc-crypto-provider.js";
import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
import type { Wordlist } from "../wordlists/index.js";
import type { PqcAccountType } from "./pqc-account.js";
export interface PqcEncryptOptions {
    readonly progressCallback?: ProgressCallback;
    readonly includeMnemonicPassphrase?: boolean;
    readonly scrypt?: {
        readonly N?: number;
        readonly r?: number;
        readonly p?: number;
    };
}
export interface PqcEncryptedWalletRestoreOptions {
    readonly cryptoProvider: PqcCryptoProvider;
    readonly mnemonicPassphrase?: string;
    readonly wordlist?: Wordlist;
    readonly extractable?: boolean;
    readonly expectedNetworkId?: number;
    readonly progressCallback?: ProgressCallback;
}
export interface PqcMnemonicBackupData {
    readonly mnemonicEntropy: string;
    readonly mnemonicLocale: string;
    readonly mnemonicPassphraseIncluded: boolean;
    readonly mnemonicPassphraseRequired: boolean;
    readonly mnemonicPassphrase?: string;
}
export interface PqcHDWalletBackupPayload extends PqcMnemonicBackupData {
    readonly version: 2;
    readonly walletMode: "single";
    readonly algorithm: PqcAlgorithm;
    readonly path: string;
    readonly networkId: number;
    readonly derivationVersion: number;
    readonly expectedAddress: string;
}
export interface MultiPqcHDWalletBackupPayload extends PqcMnemonicBackupData {
    readonly version: 2;
    readonly walletMode: "multi";
    readonly algorithms: readonly PqcAlgorithm[];
    readonly accountType: PqcAccountType;
    readonly path: string;
    readonly networkId: number;
    readonly derivationVersion: number;
    readonly expectedAddresses: Readonly<Partial<Record<PqcAlgorithm, string>>>;
    readonly expectedAddress: string;
    readonly certificateHash: string;
}
export type PqcWalletBackupPayload = PqcHDWalletBackupPayload | MultiPqcHDWalletBackupPayload;
export interface PqcEncryptedJson {
    readonly version: 1;
    readonly type: "qoin-pqc-hd-keystore";
    readonly id: string;
    readonly crypto: {
        readonly cipher: "aes-256-gcm";
        readonly ciphertext: string;
        readonly cipherparams: {
            readonly iv: string;
        };
        readonly kdf: "scrypt";
        readonly kdfparams: {
            readonly salt: string;
            readonly n: number;
            readonly r: number;
            readonly p: number;
            readonly dklen: 32;
        };
        readonly tag: string;
    };
}
//# sourceMappingURL=pqc-json-keystore-types.d.ts.map