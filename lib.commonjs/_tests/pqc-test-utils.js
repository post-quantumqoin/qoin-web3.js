"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.testWalletOptions = exports.TestPqcBackend = void 0;
const index_js_1 = require("../crypto/index.js");
const pqc_algorithm_js_1 = require("../crypto/pqc-algorithm.js");
const index_js_2 = require("../utils/index.js");
function concat(a, b) {
    const result = new Uint8Array(a.length + b.length);
    result.set(a);
    result.set(b, a.length);
    return result;
}
function expand(label, input, length) {
    const result = new Uint8Array(length);
    let offset = 0;
    let counter = 0;
    while (offset < length) {
        const block = (0, index_js_2.getBytes)((0, index_js_1.sha256)(concat((0, index_js_2.toUtf8Bytes)(`${label}:${counter++}:`), input)));
        const size = Math.min(block.length, length - offset);
        result.set(block.slice(0, size), offset);
        offset += size;
    }
    return result;
}
function publicFromPrivate(algorithm, privateKey) {
    return expand("public", privateKey, (0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(algorithm).publicKeyLength);
}
class TestPqcBackend {
    name = "test-pqc-backend";
    #counter = 0;
    async randomBytes(length) {
        return expand("random", new Uint8Array([this.#counter++]), length);
    }
    async generateKeyPair(options) {
        const info = (0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(options.algorithm);
        const seed = await this.randomBytes(info.seedLength);
        return await this.keyPairFromSeed({ algorithm: options.algorithm, seed });
    }
    async keyPairFromSeed(options) {
        const info = (0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(options.algorithm);
        if (options.seed.length !== info.seedLength) {
            throw new TypeError("invalid seed length");
        }
        const privateKey = expand("private", options.seed, info.privateKeyLength);
        return { keyRef: { type: "memory", privateKey }, publicKey: publicFromPrivate(options.algorithm, privateKey) };
    }
    async importPrivateKey(options) {
        const privateKey = new Uint8Array(options.privateKey);
        return { keyRef: { type: "memory", privateKey }, publicKey: publicFromPrivate(options.algorithm, privateKey) };
    }
    async exportPrivateKey(keyRef) {
        if (keyRef.type !== "memory") {
            throw new TypeError("unsupported test key reference");
        }
        return new Uint8Array(keyRef.privateKey);
    }
    async sign(options) {
        if (options.keyRef.type !== "memory") {
            throw new TypeError("unsupported test key reference");
        }
        return expand("signature", concat(options.context || new Uint8Array(), options.message), (0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(options.algorithm).signatureLength);
    }
    async verify(options) {
        const expected = expand("signature", concat(options.context || new Uint8Array(), options.message), (0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(options.algorithm).signatureLength);
        if (expected.length !== options.signature.length) {
            return false;
        }
        return expected.every((value, index) => value === options.signature[index]);
    }
}
exports.TestPqcBackend = TestPqcBackend;
exports.testWalletOptions = {
    cryptoProvider: new TestPqcBackend(),
    algorithm: "Falcon512",
    networkId: 42,
    path: "m/44'/999'/0'/0'/0'"
};
//# sourceMappingURL=pqc-test-utils.js.map