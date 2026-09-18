import type { PqcAlgorithm } from "./pqc-algorithm.js";
import type { PqcKeyReference } from "./key-reference.js";
export interface PqcKeyPairResult {
    readonly keyRef: PqcKeyReference;
    readonly publicKey: Uint8Array;
}
export interface PqcCryptoProvider {
    readonly name: string;
    randomBytes(length: number): Promise<Uint8Array>;
    generateKeyPair(options: {
        algorithm: PqcAlgorithm;
        extractable?: boolean;
    }): Promise<PqcKeyPairResult>;
    keyPairFromSeed(options: {
        algorithm: PqcAlgorithm;
        seed: Uint8Array;
        extractable?: boolean;
    }): Promise<PqcKeyPairResult>;
    importPrivateKey(options: {
        algorithm: PqcAlgorithm;
        privateKey: Uint8Array;
        extractable?: boolean;
    }): Promise<PqcKeyPairResult>;
    exportPrivateKey?(keyRef: PqcKeyReference): Promise<Uint8Array>;
    sign(options: {
        keyRef: PqcKeyReference;
        algorithm: PqcAlgorithm;
        message: Uint8Array;
        context?: Uint8Array;
    }): Promise<Uint8Array>;
    verify(options: {
        publicKey: Uint8Array;
        algorithm: PqcAlgorithm;
        message: Uint8Array;
        signature: Uint8Array;
        context?: Uint8Array;
    }): Promise<boolean>;
    deleteKey?(keyRef: PqcKeyReference): Promise<void>;
}
//# sourceMappingURL=pqc-crypto-provider.d.ts.map