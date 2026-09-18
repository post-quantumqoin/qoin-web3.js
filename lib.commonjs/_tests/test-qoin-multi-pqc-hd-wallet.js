"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const assert_1 = tslib_1.__importDefault(require("assert"));
const index_js_1 = require("../index.js");
const pqc_test_utils_js_1 = require("./pqc-test-utils.js");
describe("Qoin multi-algorithm PQC HD wallet", function () {
    it("creates multiple PQC algorithm wallets from one mnemonic", async function () {
        const wallet = await (0, index_js_1.createRandomPqcHDWallets)({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"], primaryAlgorithm: "Falcon512",
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        assert_1.default.equal(wallet.keyType, "pqc");
        assert_1.default.equal(wallet.walletMode, "multi");
        assert_1.default.equal(wallet.mnemonic.phrase.split(" ").length, 24);
        assert_1.default.deepEqual(wallet.algorithms, ["Falcon512", "Falcon1024"]);
        assert_1.default.equal(wallet.primaryWallet.algorithm, "Falcon512");
        assert_1.default.equal(wallet.address, wallet.primaryWallet.address);
        assert_1.default.equal(wallet.getWallet("Falcon1024").path, "m/44'/999'/0'/0'/0'");
        assert_1.default.notEqual(wallet.getWallet("Falcon512").address, wallet.getWallet("Falcon1024").address);
    });
    it("creates multiple PQC algorithm wallets through the unified entry point", async function () {
        const wallet = await (0, index_js_1.createRandomHDWallet)({
            keyType: "pqc",
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"], primaryAlgorithm: "Falcon1024",
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        assert_1.default.ok(wallet instanceof index_js_1.MultiPqcHDWallet);
        assert_1.default.deepEqual(wallet.algorithms, ["Falcon512", "Falcon1024"]);
        assert_1.default.equal(wallet.primaryWallet.algorithm, "Falcon1024");
        assert_1.default.equal(wallet.address, wallet.getWallet("Falcon1024").address);
        assert_1.default.notEqual(wallet.address, wallet.getWallet("Falcon512").address);
    });
    it("signs and verifies the same message with each enabled PQC algorithm", async function () {
        const wallet = await (0, index_js_1.createRandomPqcHDWallets)({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const signed = await wallet.signMessage("hello qoin");
        assert_1.default.equal(signed.keyType, "pqc");
        assert_1.default.equal(signed.signatureMode, "multi");
        assert_1.default.equal(signed.signatures.length, 2);
        assert_1.default.deepEqual(signed.signatures.map((entry) => entry.algorithm), ["Falcon512", "Falcon1024"]);
        assert_1.default.ok(await wallet.verifyMessage("hello qoin", signed));
        assert_1.default.equal(await wallet.verifyMessage("changed message", signed), false);
    });
    it("restores the same multi-algorithm wallets from the mnemonic phrase", async function () {
        const created = await (0, index_js_1.createRandomPqcHDWallets)({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const restored = await (0, index_js_1.restorePqcHDWallets)(created.mnemonic.phrase, {
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'"
        });
        assert_1.default.equal(restored.getWallet("Falcon512").address, created.getWallet("Falcon512").address);
        assert_1.default.equal(restored.getWallet("Falcon1024").address, created.getWallet("Falcon1024").address);
    });
    it("restores multiple PQC algorithm wallets through the unified entry point", async function () {
        const created = await (0, index_js_1.createRandomHDWallet)({
            keyType: "pqc",
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const restored = await (0, index_js_1.restoreHDWallet)({
            keyType: "pqc", phrase: created.mnemonic.phrase,
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'"
        });
        assert_1.default.ok(restored instanceof index_js_1.MultiPqcHDWallet);
        assert_1.default.equal(restored.getWallet("Falcon512").address, created.getWallet("Falcon512").address);
        assert_1.default.equal(restored.getWallet("Falcon1024").address, created.getWallet("Falcon1024").address);
    });
});
//# sourceMappingURL=test-qoin-multi-pqc-hd-wallet.js.map