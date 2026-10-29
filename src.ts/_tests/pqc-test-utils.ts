import { sha256 } from "../crypto/index.js";
import { getPqcAlgorithmInfo } from "../crypto/pqc-algorithm.js";
import { getBytes, toUtf8Bytes } from "../utils/index.js";

import type { PqcCryptoProvider, PqcKeyPairResult } from "../crypto/pqc-crypto-provider.js";
import type { PqcKeyReference } from "../crypto/key-reference.js";
import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";

function concat(a: Uint8Array, b: Uint8Array): Uint8Array {
    const result = new Uint8Array(a.length + b.length);
    result.set(a); result.set(b, a.length);
    return result;
}

function expand(label: string, input: Uint8Array, length: number): Uint8Array {
    const result = new Uint8Array(length);
    let offset = 0;
    let counter = 0;
    while (offset < length) {
        const block = getBytes(sha256(concat(toUtf8Bytes(`${ label }:${ counter++ }:`), input)));
        const size = Math.min(block.length, length - offset);
        result.set(block.slice(0, size), offset);
        offset += size;
    }
    return result;
}

function publicFromPrivate(algorithm: PqcAlgorithm, privateKey: Uint8Array): Uint8Array {
    return expand("public", privateKey, getPqcAlgorithmInfo(algorithm).publicKeyLength);
}

export class TestPqcBackend implements PqcCryptoProvider {
    readonly name = "test-pqc-backend";
    #counter = 0;

    async randomBytes(length: number): Promise<Uint8Array> {
        return expand("random", new Uint8Array([ this.#counter++ ]), length);
    }

    async generateKeyPair(options: { algorithm: PqcAlgorithm }): Promise<PqcKeyPairResult> {
        const info = getPqcAlgorithmInfo(options.algorithm);
        const seed = await this.randomBytes(info.seedLength);
        return await this.keyPairFromSeed({ algorithm: options.algorithm, seed });
    }

    async keyPairFromSeed(options: { algorithm: PqcAlgorithm; seed: Uint8Array }): Promise<PqcKeyPairResult> {
        const info = getPqcAlgorithmInfo(options.algorithm);
        if (options.seed.length !== info.seedLength) { throw new TypeError("invalid seed length"); }
        const privateKey = expand("private", options.seed, info.privateKeyLength);
        return { keyRef: { type: "memory", privateKey }, publicKey: publicFromPrivate(options.algorithm, privateKey) };
    }

    async importPrivateKey(options: { algorithm: PqcAlgorithm; privateKey: Uint8Array }): Promise<PqcKeyPairResult> {
        const privateKey = new Uint8Array(options.privateKey);
        return { keyRef: { type: "memory", privateKey }, publicKey: publicFromPrivate(options.algorithm, privateKey) };
    }

    async exportPrivateKey(keyRef: PqcKeyReference): Promise<Uint8Array> {
        if (keyRef.type !== "memory") { throw new TypeError("unsupported test key reference"); }
        return new Uint8Array(keyRef.privateKey);
    }

    async sign(options: { keyRef: PqcKeyReference; algorithm: PqcAlgorithm; message: Uint8Array; context?: Uint8Array }): Promise<Uint8Array> {
        if (options.keyRef.type !== "memory") { throw new TypeError("unsupported test key reference"); }
        return expand("signature", concat(options.context || new Uint8Array(), options.message), getPqcAlgorithmInfo(options.algorithm).signatureLength);
    }

    async verify(options: { publicKey: Uint8Array; algorithm: PqcAlgorithm; message: Uint8Array; signature: Uint8Array; context?: Uint8Array }): Promise<boolean> {
        const expected = expand("signature", concat(options.context || new Uint8Array(), options.message), getPqcAlgorithmInfo(options.algorithm).signatureLength);
        if (expected.length !== options.signature.length) { return false; }
        return expected.every((value, index) => value === options.signature[index]);
    }
}

export const testWalletOptions = {
    cryptoProvider: new TestPqcBackend(),
    algorithm: "Falcon512" as const,
    networkId: 42,
    path: "m/44'/999'/0'/0'/0'"
};
