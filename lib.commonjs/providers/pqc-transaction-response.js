"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PqcTransactionResponse = void 0;
const provider_js_1 = require("./provider.js");
const index_js_1 = require("../utils/index.js");
/** Standard-compatible response for a PQC transaction without fake ECDSA fields. */
class PqcTransactionResponse extends provider_js_1.TransactionResponse {
    rawTransaction;
    constructor(init) {
        const tx = init.transaction;
        if (tx.nonce == null || tx.gasLimit == null || tx.chainId == null ||
            tx.maxFeePerGas == null || tx.maxPriorityFeePerGas == null) {
            throw new TypeError("PQC transaction response requires a populated transaction");
        }
        super({
            blockNumber: null,
            blockHash: null,
            hash: init.hash,
            index: 0,
            type: 2,
            to: typeof (tx.to) === "string" ? tx.to : null,
            from: init.from,
            nonce: (0, index_js_1.getNumber)(tx.nonce),
            gasLimit: (0, index_js_1.getBigInt)(tx.gasLimit),
            gasPrice: (0, index_js_1.getBigInt)(tx.maxFeePerGas),
            maxPriorityFeePerGas: (0, index_js_1.getBigInt)(tx.maxPriorityFeePerGas),
            maxFeePerGas: (0, index_js_1.getBigInt)(tx.maxFeePerGas),
            data: tx.data || "0x",
            value: (0, index_js_1.getBigInt)(tx.value || 0),
            chainId: (0, index_js_1.getBigInt)(tx.chainId),
            signature: null,
            accessList: [],
            authorizationList: null
        }, init.provider);
        this.rawTransaction = init.rawTransaction;
    }
    toJSON() {
        return {
            ...super.toJSON(),
            _type: "PqcTransactionResponse",
            rawTransaction: this.rawTransaction
        };
    }
}
exports.PqcTransactionResponse = PqcTransactionResponse;
//# sourceMappingURL=pqc-transaction-response.js.map