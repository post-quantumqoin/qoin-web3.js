import type { QoinAddressCodec } from "./qoin-address.js";
export interface SerializedPqcAddressOptions {
    readonly serializedPublicKey: Uint8Array;
    readonly networkId: number;
}
export interface SerializedPqcAddressBackend {
    fromSerializedPublicKey(options: SerializedPqcAddressOptions): string;
    isValid(address: string, networkId?: number): boolean;
}
/**
 * Adapts js-address-style byte operations to the public-key codec used by wallets.
 * qoin-web3 owns PqcCertPubkey serialization; the backend only receives bytes.
 */
export declare function createPqcAddressCodec(backend: SerializedPqcAddressBackend): QoinAddressCodec;
//# sourceMappingURL=pqc-address-codec.d.ts.map