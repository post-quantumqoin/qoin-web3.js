import { encodeSignedPqcTransaction, getPqcTransactionSigningBytes } from "../transaction/pqc-transaction.js";
/** Coordinates an offline PQC account with the pure transaction codec. */
export async function signPqcTransaction(account, tx) {
    if (account.accountType !== "delegated") {
        throw new TypeError("eth_sendRawTransaction currently supports delegated PQC accounts only");
    }
    const context = { address: account.address, chainId: BigInt(account.networkId) };
    const signingBytes = getPqcTransactionSigningBytes(tx, context);
    const signature = await account.signMessageEnvelope(signingBytes);
    return encodeSignedPqcTransaction(tx, signature, context);
}
//# sourceMappingURL=pqc-transaction-signing.js.map