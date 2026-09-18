"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const assert_1 = tslib_1.__importDefault(require("assert"));
const index_js_1 = require("../index.js");
const pqc_test_utils_js_1 = require("./pqc-test-utils.js");
describe("Qoin PQC HD wallet creation", function () {
    it("creates a 24-word wallet with a native/WASM-compatible backend", async function () {
        const wallet = await index_js_1.PqcHDWallet.createRandom({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        assert_1.default.equal(wallet.mnemonic.phrase.split(" ").length, 24);
        assert_1.default.equal(wallet.algorithm, "Falcon512");
        assert_1.default.match(wallet.address, /^0x[0-9a-f]{40}$/);
        assert_1.default.equal(wallet.toJSON().derivationVersion, wallet.derivationVersion);
    });
    it("creates ECC and PQC wallets through the unified entry point", async function () {
        const ecc = await (0, index_js_1.createRandomHDWallet)({ keyType: "ecc", algorithm: "secp256k1", words: 12 });
        assert_1.default.equal(ecc.mnemonic?.phrase.split(" ").length, 12);
        const pqc = await (0, index_js_1.createRandomHDWallet)({
            keyType: "pqc", cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        assert_1.default.equal(pqc.mnemonic.phrase.split(" ").length, 24);
        assert_1.default.equal(pqc.keyType, "pqc");
    });
    it("creates and restores a Falcon512 wallet using a 48-byte account seed", async function () {
        const created = await index_js_1.PqcHDWallet.createRandom({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 12
        });
        const restored = await index_js_1.PqcHDWallet.fromPhrase(created.mnemonic.phrase, {
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/0'/0'/0'"
        });
        assert_1.default.equal(created.algorithm, "Falcon512");
        assert_1.default.equal(created.publicKey.length, 897);
        assert_1.default.equal(restored.address, created.address);
        assert_1.default.deepEqual(restored.publicKey, created.publicKey);
    });
});
//# sourceMappingURL=test-qoin-hd-wallet-create.js.map