import { AbstractSigner } from "../providers/abstract-signer.js";
import type { TypedDataDomain, TypedDataField } from "../hash/index.js";
import type { SignatureEnvelope } from "../crypto/pqc-signature-types.js";
import type { JsonRpcApiProvider } from "../providers/provider-jsonrpc.js";
import type { Provider, TransactionRequest } from "../providers/provider.js";
import type { PqcTransactionResponse } from "../providers/pqc-transaction-response.js";
import type { TransactionLike } from "../transaction/index.js";
import type { BytesLike } from "../utils/index.js";
import type { PqcAccount } from "./pqc-account.js";
/** Provider-connected adapter which exposes an offline PQC account as a standard Signer. */
export declare class PqcWalletSigner extends AbstractSigner<JsonRpcApiProvider> {
    readonly account: PqcAccount;
    constructor(account: PqcAccount, provider: JsonRpcApiProvider);
    getAddress(): Promise<string>;
    connect(provider: null | Provider): PqcWalletSigner;
    populateTransaction(tx: TransactionRequest): Promise<TransactionLike<string>>;
    signTransaction(tx: TransactionRequest): Promise<string>;
    sendTransaction(tx: TransactionRequest): Promise<PqcTransactionResponse>;
    signMessage(message: string | Uint8Array): Promise<string>;
    signTypedData(_domain: TypedDataDomain, _types: Record<string, Array<TypedDataField>>, _value: Record<string, any>): Promise<string>;
    signMessageEnvelope(message: string | BytesLike): Promise<SignatureEnvelope>;
}
//# sourceMappingURL=pqc-wallet-signer.d.ts.map