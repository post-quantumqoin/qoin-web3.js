import { TransactionResponse } from "./provider.js";
import type { JsonRpcApiProvider } from "./provider-jsonrpc.js";
import type { TransactionRequest } from "./provider.js";
/** Standard-compatible response for a PQC transaction without fake ECDSA fields. */
export declare class PqcTransactionResponse extends TransactionResponse {
    readonly rawTransaction: string;
    constructor(init: {
        hash: string;
        rawTransaction: string;
        transaction: TransactionRequest;
        from: string;
        provider: JsonRpcApiProvider;
    });
    toJSON(): object;
}
//# sourceMappingURL=pqc-transaction-response.d.ts.map