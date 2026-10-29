import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
export interface QoinPublicKeyAddressOptions {
    readonly algorithm: PqcAlgorithm;
    readonly publicKey: Uint8Array;
    readonly networkId: number;
}
export interface QoinAddressCodec {
    fromPublicKey(options: QoinPublicKeyAddressOptions): string;
    isValid(address: string, networkId?: number): boolean;
}
export declare class QoinAddress {
    static fromPublicKey(options: QoinPublicKeyAddressOptions, codec: QoinAddressCodec): string;
    static isValid(address: string, codec: QoinAddressCodec, networkId?: number): boolean;
}
//# sourceMappingURL=qoin-address.d.ts.map