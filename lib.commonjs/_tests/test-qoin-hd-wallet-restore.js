"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const assert_1 = tslib_1.__importDefault(require("assert"));
const index_js_1 = require("../index.js");
const pqc_test_utils_js_1 = require("./pqc-test-utils.js");
describe("Qoin PQC HD wallet restoration", function () {
    it("restores the same public key and address from a phrase", async function () {
        const options = {
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/0'/0'/0'"
        };
        const created = await index_js_1.PqcHDWallet.createRandom({ ...options, words: 12 });
        const restored = await index_js_1.PqcHDWallet.fromPhrase(created.mnemonic.phrase, { ...options, cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend() });
        assert_1.default.equal(restored.address, created.address);
        assert_1.default.deepEqual(restored.publicKey, created.publicKey);
    });
    it("derives a different account for a different path", async function () {
        const wallet = await index_js_1.PqcHDWallet.createRandom({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 12
        });
        const child = await wallet.derivePath("m/44'/999'/0'/0'/1'");
        assert_1.default.notEqual(child.address, wallet.address);
    });
    it("restores an ECC wallet through the unified entry point", async function () {
        const created = await (0, index_js_1.restoreHDWallet)({
            keyType: "ecc", algorithm: "secp256k1",
            phrase: "test test test test test test test test test test test junk"
        });
        const restored = await (0, index_js_1.restoreHDWallet)({
            keyType: "ecc", algorithm: "secp256k1", phrase: created.mnemonic.phrase
        });
        assert_1.default.equal(restored.address, created.address);
    });
});
//# sourceMappingURL=test-qoin-hd-wallet-restore.js.map