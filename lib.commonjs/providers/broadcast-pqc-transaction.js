"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.broadcastPqcTransaction = void 0;
const index_js_1 = require("../crypto/index.js");
const index_js_2 = require("../utils/index.js");
const pqc_transaction_response_js_1 = require("./pqc-transaction-response.js");
/** Broadcasts a Qoin PQC raw transaction without using the standard ECDSA transaction parser. */
async function broadcastPqcTransaction(provider, rawTransaction, transaction, from) {
    const expectedHash = (0, index_js_1.keccak256)(rawTransaction);
    const result = await provider.send("eth_sendRawTransaction", [rawTransaction]);
    (0, index_js_2.assertArgument)(typeof (result) === "string" && (0, index_js_2.isHexString)(result, 32), "invalid transaction hash returned by provider", "result", result);
    const returnedHash = result.toLowerCase();
    if (returnedHash !== expectedHash.toLowerCase()) {
        throw new Error("returned transaction hash does not match raw transaction hash");
    }
    return new pqc_transaction_response_js_1.PqcTransactionResponse({
        hash: returnedHash,
        rawTransaction,
        transaction,
        from,
        provider
    });
}
exports.broadcastPqcTransaction = broadcastPqcTransaction;
//# sourceMappingURL=broadcast-pqc-transaction.js.map