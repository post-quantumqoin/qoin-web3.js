import { keccak256 } from "../crypto/index.js";
import { assertArgument, isHexString } from "../utils/index.js";
import { PqcTransactionResponse } from "./pqc-transaction-response.js";

import type { TransactionRequest } from "./provider.js";
import type { JsonRpcApiProvider } from "./provider-jsonrpc.js";

/** Broadcasts a Qoin PQC raw transaction without using the standard ECDSA transaction parser. */
export async function broadcastPqcTransaction(
    provider: JsonRpcApiProvider,
    rawTransaction: string,
    transaction: TransactionRequest,
    from: string
): Promise<PqcTransactionResponse> {
    const expectedHash = keccak256(rawTransaction);
    const result: unknown = await provider.send("eth_sendRawTransaction", [ rawTransaction ]);
    assertArgument(typeof(result) === "string" && isHexString(result, 32),
        "invalid transaction hash returned by provider", "result", result);

    const returnedHash = result.toLowerCase();
    if (returnedHash !== expectedHash.toLowerCase()) {
        throw new Error("returned transaction hash does not match raw transaction hash");
    }
    return new PqcTransactionResponse({
        hash: returnedHash,
        rawTransaction,
        transaction,
        from,
        provider
    });
}
