import type { PQCCert } from "../crypto/pqc-certificate.js";
import type { SignatureEnvelope } from "../crypto/pqc-signature-types.js";
import type { BytesLike } from "../utils/index.js";
export type PqcAccountType = "delegated" | "multi-pqc";
/** Offline PQC account capabilities, independent from RPC and transaction transport. */
export interface PqcAccount {
    readonly keyType: "pqc";
    readonly accountType: PqcAccountType;
    readonly address: string;
    readonly networkId: number;
    readonly certificate: PQCCert;
    readonly destroyed: boolean;
    signMessageEnvelope(message: string | BytesLike): Promise<SignatureEnvelope>;
    verifyMessageEnvelope(message: string | BytesLike, signature: SignatureEnvelope): Promise<boolean>;
    destroy(): Promise<void>;
}
//# sourceMappingURL=pqc-account.d.ts.map