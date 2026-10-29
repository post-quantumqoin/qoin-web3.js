import type { TransactionRequest } from "../providers/provider.js";
import type { PqcAccount } from "./pqc-account.js";
/** Coordinates an offline PQC account with the pure transaction codec. */
export declare function signPqcTransaction(account: PqcAccount, tx: TransactionRequest): Promise<string>;
//# sourceMappingURL=pqc-transaction-signing.d.ts.map