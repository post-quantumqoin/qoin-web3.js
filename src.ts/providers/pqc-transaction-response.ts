import { TransactionResponse } from "./provider.js";
import { getBigInt, getNumber } from "../utils/index.js";

import type { JsonRpcApiProvider } from "./provider-jsonrpc.js";
import type { TransactionRequest } from "./provider.js";

/** Standard-compatible response for a PQC transaction without fake ECDSA fields. */
export class PqcTransactionResponse extends TransactionResponse {
    readonly rawTransaction: string;

    constructor(init: {
        hash: string;
        rawTransaction: string;
        transaction: TransactionRequest;
        from: string;
        provider: JsonRpcApiProvider;
    }) {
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
            to: typeof(tx.to) === "string" ? tx.to: null,
            from: init.from,
            nonce: getNumber(tx.nonce),
            gasLimit: getBigInt(tx.gasLimit),
            gasPrice: getBigInt(tx.maxFeePerGas),
            maxPriorityFeePerGas: getBigInt(tx.maxPriorityFeePerGas),
            maxFeePerGas: getBigInt(tx.maxFeePerGas),
            data: tx.data || "0x",
            value: getBigInt(tx.value || 0),
            chainId: getBigInt(tx.chainId),
            signature: null,
            accessList: [],
            authorizationList: null
        }, init.provider);
        this.rawTransaction = init.rawTransaction;
    }

    toJSON(): object {
        return {
            ...super.toJSON(),
            _type: "PqcTransactionResponse",
            rawTransaction: this.rawTransaction
        };
    }
}
