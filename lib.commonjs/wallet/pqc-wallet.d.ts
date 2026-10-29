import { PqcWalletSigner } from "./pqc-wallet-signer.js";
import type { PqcKeyPairResult, PqcCryptoProvider } from "../crypto/pqc-crypto-provider.js";
import type { PqcKeyReference } from "../crypto/key-reference.js";
import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
import type { PQCCert } from "../crypto/pqc-certificate.js";
import type { DelegatedSignatureEnvelope, PqcAlgorithmSignature, SignatureEnvelope } from "../crypto/pqc-signature-types.js";
import type { BytesLike } from "../utils/index.js";
import type { JsonRpcApiProvider } from "../providers/provider-jsonrpc.js";
import type { TransactionRequest } from "../providers/provider.js";
import type { PqcWalletData, PqcWalletSource } from "./wallet-data.js";
import type { PqcAccount } from "./pqc-account.js";
export interface PqcWalletOptions {
    readonly cryptoProvider: PqcCryptoProvider;
    readonly networkId: number;
    readonly algorithm?: PqcAlgorithm;
    readonly extractable?: boolean;
}
export interface PqcWalletInit {
    readonly cryptoProvider: PqcCryptoProvider;
    readonly networkId: number;
    readonly algorithm: PqcAlgorithm;
    readonly source: PqcWalletSource;
    readonly keyPair: PqcKeyPairResult;
    readonly extractable?: boolean;
}
export declare class PqcWallet implements PqcAccount {
    #private;
    readonly keyType: "pqc";
    readonly walletMode: "single";
    readonly accountType: "delegated";
    readonly address: string;
    readonly algorithm: PqcAlgorithm;
    readonly networkId: number;
    readonly source: PqcWalletSource;
    readonly extractable: boolean;
    protected readonly cryptoProvider: PqcCryptoProvider;
    protected constructor(init: PqcWalletInit);
    get publicKey(): Uint8Array;
    get keyRef(): PqcKeyReference;
    get certificate(): PQCCert;
    get destroyed(): boolean;
    static createRandom(options: PqcWalletOptions): Promise<PqcWallet>;
    static fromPrivateKey(privateKey: string | BytesLike, options: PqcWalletOptions): Promise<PqcWallet>;
    exportPrivateKey(): Promise<string>;
    /** Internal algorithm-level operation used to assemble an outer envelope. */
    signAlgorithmMessage(message: string | BytesLike): Promise<PqcAlgorithmSignature>;
    verifyAlgorithmMessage(message: string | BytesLike, signature: PqcAlgorithmSignature): Promise<boolean>;
    /** Returns the complete core-types compatible delegated signature body. */
    signMessageEnvelope(message: string | BytesLike): Promise<DelegatedSignatureEnvelope>;
    signTransaction(tx: TransactionRequest): Promise<string>;
    connect(provider: JsonRpcApiProvider): PqcWalletSigner;
    verifyMessageEnvelope(message: string | BytesLike, signature: SignatureEnvelope): Promise<boolean>;
    destroy(): Promise<void>;
    toJSON(): PqcWalletData;
}
//# sourceMappingURL=pqc-wallet.d.ts.map