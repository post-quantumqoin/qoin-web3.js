import type { PqcCryptoProvider, PqcKeyPairResult } from "../crypto/pqc-crypto-provider.js";
import type { PqcKeyReference } from "../crypto/key-reference.js";
import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
export declare class TestPqcBackend implements PqcCryptoProvider {
    #private;
    readonly name = "test-pqc-backend";
    randomBytes(length: number): Promise<Uint8Array>;
    generateKeyPair(options: {
        algorithm: PqcAlgorithm;
    }): Promise<PqcKeyPairResult>;
    keyPairFromSeed(options: {
        algorithm: PqcAlgorithm;
        seed: Uint8Array;
    }): Promise<PqcKeyPairResult>;
    importPrivateKey(options: {
        algorithm: PqcAlgorithm;
        privateKey: Uint8Array;
    }): Promise<PqcKeyPairResult>;
    exportPrivateKey(keyRef: PqcKeyReference): Promise<Uint8Array>;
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
}
export declare const testWalletOptions: {
    cryptoProvider: TestPqcBackend;
    algorithm: "Falcon512";
    networkId: number;
    path: string;
};
//# sourceMappingURL=pqc-test-utils.d.ts.map