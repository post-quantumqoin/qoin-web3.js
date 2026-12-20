import {
    encodeSignedPqcTransaction, getPqcTransactionSigningBytes
} from "../transaction/pqc-transaction.js";

import type { TransactionRequest } from "../providers/provider.js";
import type { PqcAccount } from "./pqc-account.js";

/** Coordinates an offline PQC account with the pure transaction codec. */
export async function signPqcTransaction(account: PqcAccount, tx: TransactionRequest): Promise<string> {
    if (account.accountType !== "delegated") {
        throw new TypeError("eth_sendRawTransaction currently supports delegated PQC accounts only");
    }
    const context = { address: account.address, chainId: BigInt(account.networkId) };
    const signingBytes = getPqcTransactionSigningBytes(tx, context);
    const signature = await account.signMessageEnvelope(signingBytes);
    return encodeSignedPqcTransaction(tx, signature, context);
}
