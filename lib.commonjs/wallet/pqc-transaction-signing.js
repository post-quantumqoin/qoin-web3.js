"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.signPqcTransaction = void 0;
const pqc_transaction_js_1 = require("../transaction/pqc-transaction.js");
/** Coordinates an offline PQC account with the pure transaction codec. */
async function signPqcTransaction(account, tx) {
    if (account.accountType !== "delegated") {
        throw new TypeError("eth_sendRawTransaction currently supports delegated PQC accounts only");
    }
    const context = { address: account.address, chainId: BigInt(account.networkId) };
    const signingBytes = (0, pqc_transaction_js_1.getPqcTransactionSigningBytes)(tx, context);
    const signature = await account.signMessageEnvelope(signingBytes);
    return (0, pqc_transaction_js_1.encodeSignedPqcTransaction)(tx, signature, context);
}
exports.signPqcTransaction = signPqcTransaction;
//# sourceMappingURL=pqc-transaction-signing.js.map