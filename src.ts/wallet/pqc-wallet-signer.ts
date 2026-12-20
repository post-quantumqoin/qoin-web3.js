import { serializePqcSignatureEnvelope } from "../crypto/pqc-signature-codec.js";
import { broadcastPqcTransaction } from "../providers/broadcast-pqc-transaction.js";
import { AbstractSigner } from "../providers/abstract-signer.js";
import { assertArgument, hexlify } from "../utils/index.js";
import { signPqcTransaction } from "./pqc-transaction-signing.js";

import type { TypedDataDomain, TypedDataField } from "../hash/index.js";
import type { SignatureEnvelope } from "../crypto/pqc-signature-types.js";
import type { JsonRpcApiProvider } from "../providers/provider-jsonrpc.js";
import type { Provider, TransactionRequest } from "../providers/provider.js";
import type { PqcTransactionResponse } from "../providers/pqc-transaction-response.js";
import type { TransactionLike } from "../transaction/index.js";
import type { BytesLike } from "../utils/index.js";
import type { PqcAccount } from "./pqc-account.js";

/** Provider-connected adapter which exposes an offline PQC account as a standard Signer. */
export class PqcWalletSigner extends AbstractSigner<JsonRpcApiProvider> {
    readonly account: PqcAccount;

    constructor(account: PqcAccount, provider: JsonRpcApiProvider) {
        super(provider);
        this.account = account;
    }

    async getAddress(): Promise<string> { return this.account.address; }

    connect(provider: null | Provider): PqcWalletSigner {
        assertArgument(provider != null && typeof((provider as any).send) === "function",
            "PQC wallet requires a JSON-RPC provider", "provider", provider);
        return new PqcWalletSigner(this.account, provider as JsonRpcApiProvider);
    }

    async populateTransaction(tx: TransactionRequest): Promise<TransactionLike<string>> {
        if (tx.type != null && tx.type !== 2) { throw new TypeError("Qoin PQC transaction only supports type 2"); }
        if (tx.gasPrice != null) { throw new TypeError("gasPrice is not supported; use EIP-1559 fee fields"); }
        if (tx.accessList != null && (!Array.isArray(tx.accessList) || tx.accessList.length !== 0)) {
            throw new TypeError("Qoin currently requires an empty accessList");
        }
        if (tx.authorizationList != null || tx.blobs != null ||
            tx.blobVersionedHashes != null || tx.maxFeePerBlobGas != null) {
            throw new TypeError("EIP-4844 and EIP-7702 fields are not supported by Qoin PQC transactions");
        }

        const populated = await super.populateTransaction({ ...tx, type: 2, accessList: [] });
        const network = await this.provider.getNetwork();
        assertArgument(network.chainId === BigInt(this.account.networkId),
            "wallet networkId does not match provider chainId", "networkId", this.account.networkId);
        return populated;
    }

    async signTransaction(tx: TransactionRequest): Promise<string> {
        return await signPqcTransaction(this.account, tx);
    }

    async sendTransaction(tx: TransactionRequest): Promise<PqcTransactionResponse> {
        const populated = await this.populateTransaction(tx);
        const rawTransaction = await this.signTransaction(populated);
        return await broadcastPqcTransaction(this.provider, rawTransaction, populated, this.account.address);
    }

    async signMessage(message: string | Uint8Array): Promise<string> {
        const envelope = await this.account.signMessageEnvelope(message);
        return hexlify(serializePqcSignatureEnvelope(envelope));
    }

    async signTypedData(
        _domain: TypedDataDomain,
        _types: Record<string, Array<TypedDataField>>,
        _value: Record<string, any>
    ): Promise<string> {
        throw new Error("PQC typed-data signing is not implemented");
    }

    async signMessageEnvelope(message: string | BytesLike): Promise<SignatureEnvelope> {
        return await this.account.signMessageEnvelope(message);
    }
}
