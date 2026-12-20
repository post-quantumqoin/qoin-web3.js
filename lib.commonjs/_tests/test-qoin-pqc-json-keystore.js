"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const assert_1 = tslib_1.__importDefault(require("assert"));
const index_js_1 = require("../index.js");
const pqc_test_utils_js_1 = require("./pqc-test-utils.js");
const fastScrypt = { N: 1 << 10, r: 8, p: 1 };
describe("Qoin PQC JSON keystore", function () {
    this.timeout(30000);
    it("encrypts and restores a single-algorithm HD wallet", async function () {
        const created = await (0, index_js_1.createRandomHDWallet)({
            keyType: "pqc", algorithm: "Falcon512", words: 12,
            path: "m/44'/999'/0'/0'/0'", networkId: 42,
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(), extractable: false
        });
        const json = await created.encrypt("test-password", { scrypt: fastScrypt });
        assert_1.default.ok((0, index_js_1.isPqcKeystoreJson)(json));
        assert_1.default.equal(json.includes(created.mnemonic.entropy.substring(2)), false);
        assert_1.default.equal(json.includes("keyRef"), false);
        const restored = await index_js_1.PqcHDWallet.fromEncryptedJson(json, "test-password", {
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(), expectedNetworkId: 42, extractable: false
        });
        assert_1.default.equal(restored.address, created.address);
        assert_1.default.deepEqual(restored.publicKey, created.publicKey);
        assert_1.default.equal(restored.path, created.path);
        assert_1.default.equal(restored.algorithm, created.algorithm);
    });
    it("rejects an incorrect password with a uniform error", async function () {
        const created = await (0, index_js_1.createRandomHDWallet)({
            keyType: "pqc", algorithm: "Falcon512", words: 12,
            path: "m/44'/999'/0'/0'/0'", networkId: 42,
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend()
        });
        const json = await created.encrypt("correct-password", { scrypt: fastScrypt });
        await assert_1.default.rejects(index_js_1.PqcHDWallet.fromEncryptedJson(json, "wrong-password", { cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend() }), (error) => error instanceof index_js_1.PqcKeystoreDecryptionError);
    });
    it("encrypts and restores a multi-algorithm HD wallet", async function () {
        const created = await (0, index_js_1.createRandomHDWallet)({
            keyType: "pqc", walletMode: "multi", algorithms: ["Falcon512", "Dilithium3"],
            words: 24,
            path: "m/44'/999'/0'/0'/0'", networkId: 42,
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(), extractable: false
        });
        const json = await created.encrypt("test-password", { scrypt: fastScrypt });
        const restored = await index_js_1.MultiPqcHDWallet.fromEncryptedJson(json, "test-password", {
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(), expectedNetworkId: 42, extractable: false
        });
        assert_1.default.equal(restored.addressAlgorithm, "Dilithium3");
        assert_1.default.equal(restored.address, created.address);
        assert_1.default.equal(restored.getWallet("Falcon512").address, created.getWallet("Falcon512").address);
        assert_1.default.equal(restored.getWallet("Dilithium3").address, created.getWallet("Dilithium3").address);
    });
    it("preserves the multi-PQC account type in an encrypted backup", async function () {
        const created = await (0, index_js_1.createRandomHDWallet)({
            keyType: "pqc", walletMode: "multi", algorithms: ["Falcon512", "Dilithium3"],
            accountType: "multi-pqc", words: 24,
            path: "m/44'/999'/0'/0'/0'", networkId: 42,
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(), extractable: false
        });
        const json = await created.encrypt("test-password", { scrypt: fastScrypt });
        const restored = await index_js_1.MultiPqcHDWallet.fromEncryptedJson(json, "test-password", {
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(), expectedNetworkId: 42, extractable: false
        });
        assert_1.default.equal(restored.accountType, "multi-pqc");
        assert_1.default.equal((await restored.signMessageEnvelope("test")).type, index_js_1.SignatureType.MultiPqc);
    });
    it("requires a separately stored mnemonic passphrase by default", async function () {
        const passphrase = "independent-second-factor";
        const created = await (0, index_js_1.createRandomHDWallet)({
            keyType: "pqc", algorithm: "Dilithium3", words: 12, passphrase,
            path: "m/44'/999'/0'/0'/0'", networkId: 42,
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend()
        });
        const json = await created.encrypt("test-password", { scrypt: fastScrypt });
        assert_1.default.equal(json.includes(passphrase), false);
        await assert_1.default.rejects(index_js_1.PqcHDWallet.fromEncryptedJson(json, "test-password", { cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend() }), /mnemonic passphrase is required/);
        const restored = await index_js_1.PqcHDWallet.fromEncryptedJson(json, "test-password", {
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(), mnemonicPassphrase: passphrase
        });
        assert_1.default.equal(restored.address, created.address);
    });
    it("can include the mnemonic passphrase when explicitly requested", async function () {
        const created = await (0, index_js_1.createRandomHDWallet)({
            keyType: "pqc", algorithm: "Falcon512", words: 12, passphrase: "backup-passphrase",
            path: "m/44'/999'/0'/0'/0'", networkId: 42,
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend()
        });
        const json = await created.encrypt("test-password", {
            scrypt: fastScrypt, includeMnemonicPassphrase: true
        });
        assert_1.default.equal(json.includes("backup-passphrase"), false);
        const restored = await index_js_1.PqcHDWallet.fromEncryptedJson(json, "test-password", {
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend()
        });
        assert_1.default.equal(restored.address, created.address);
    });
});
//# sourceMappingURL=test-qoin-pqc-json-keystore.js.map