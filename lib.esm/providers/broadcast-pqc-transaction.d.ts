import { PqcTransactionResponse } from "./pqc-transaction-response.js";
import type { TransactionRequest } from "./provider.js";
import type { JsonRpcApiProvider } from "./provider-jsonrpc.js";
/** Broadcasts a Qoin PQC raw transaction without using the standard ECDSA transaction parser. */
export declare function broadcastPqcTransaction(provider: JsonRpcApiProvider, rawTransaction: string, transaction: TransactionRequest, from: string): Promise<PqcTransactionResponse>;
//# sourceMappingURL=broadcast-pqc-transaction.d.ts.map