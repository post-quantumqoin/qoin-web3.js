import { Mnemonic } from "./mnemonic.js";
import { PqcHDWallet } from "./pqc-hd-wallet.js";
import { PqcWalletSigner } from "./pqc-wallet-signer.js";
import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
import type { PQCCert } from "../crypto/pqc-certificate.js";
import type { SignatureEnvelope } from "../crypto/pqc-signature-types.js";
import type { BytesLike } from "../utils/index.js";
import type { JsonRpcApiProvider } from "../providers/provider-jsonrpc.js";
import type { TransactionRequest } from "../providers/provider.js";
import type { PqcHDWalletOptions } from "./pqc-hd-wallet.js";
import type { PqcEncryptedWalletRestoreOptions, PqcEncryptOptions } from "./pqc-json-keystore-types.js";
import type { PqcAccount, PqcAccountType } from "./pqc-account.js";
export interface MultiPqcHDWalletOptions extends Omit<PqcHDWalletOptions, "algorithm"> {
    readonly algorithms: readonly PqcAlgorithm[];
    readonly accountType?: PqcAccountType;
}
export interface CreateMultiPqcHDWalletOptions extends MultiPqcHDWalletOptions {
    readonly words?: 12 | 24;
}
export declare class MultiPqcHDWallet implements PqcAccount {
    #private;
    readonly keyType: "pqc";
    readonly walletMode: "multi";
    readonly accountType: PqcAccountType;
    readonly mnemonic: Mnemonic;
    readonly path: string;
    readonly networkId: number;
    readonly algorithms: readonly PqcAlgorithm[];
    /** The canonical first algorithm whose public key defines address. */
    readonly addressAlgorithm: PqcAlgorithm;
    readonly address: string;
    /** Certificate keys use the exact same canonical order as algorithms. */
    readonly wallets: ReadonlyMap<PqcAlgorithm, PqcHDWallet>;
    readonly derivationVersion: number;
    private constructor();
    get certificate(): PQCCert;
    get destroyed(): boolean;
    get addressWallet(): PqcHDWallet;
    get addresses(): ReadonlyMap<PqcAlgorithm, string>;
    getWallet(algorithm: PqcAlgorithm): PqcHDWallet;
    static createRandom(options: CreateMultiPqcHDWalletOptions): Promise<MultiPqcHDWallet>;
    static fromPhrase(phrase: string, options: MultiPqcHDWalletOptions): Promise<MultiPqcHDWallet>;
    static fromMnemonic(mnemonic: Mnemonic, options: MultiPqcHDWalletOptions): Promise<MultiPqcHDWallet>;
    encrypt(password: string | Uint8Array, options?: PqcEncryptOptions): Promise<string>;
    static fromEncryptedJson(json: string, password: string | Uint8Array, options: PqcEncryptedWalletRestoreOptions): Promise<MultiPqcHDWallet>;
    derivePath(path: string): Promise<MultiPqcHDWallet>;
    /**
     * Signs the same message with every configured PQC key and returns the
     * core-types compatible signature structure selected by accountType.
     */
    signMessageEnvelope(message: string | BytesLike): Promise<SignatureEnvelope>;
    signTransaction(tx: TransactionRequest): Promise<string>;
    connect(provider: JsonRpcApiProvider): PqcWalletSigner;
    verifyMessageEnvelope(message: string | BytesLike, signature: SignatureEnvelope): Promise<boolean>;
    destroy(): Promise<void>;
    toJSON(): object;
}
/** Creates a multi-algorithm PQC HD wallet without requiring walletMode. */
export declare function createRandomMultiPqcHDWallet(options: CreateMultiPqcHDWalletOptions): Promise<MultiPqcHDWallet>;
/** @deprecated Use createRandomMultiPqcHDWallet instead. */
export declare function createRandomPqcHDWallets(options: CreateMultiPqcHDWalletOptions): Promise<MultiPqcHDWallet>;
export declare function restorePqcHDWallets(phrase: string, options: MultiPqcHDWalletOptions): Promise<MultiPqcHDWallet>;
//# sourceMappingURL=multi-pqc-hd-wallet.d.ts.map